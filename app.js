// Calculadora Moto Chefe - Desenvolvido por Alan Rigon e Alisson Aldias
(function () {
  "use strict";

  // ---------- Utilidades ----------
  const $ = (id) => document.getElementById(id);
  const BRL = (v) =>
    (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const numFmt = (v) =>
    (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pctFmt = (v) => (Number(v) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
  const round2 = (v) => Math.round((Number(v) || 0) * 100) / 100;

  // Aceita "10.990,00", "10990,5", "10990.50", "R$ 1.000"
  function parseBR(str) {
    if (typeof str === "number") return str;
    let s = String(str || "").replace(/[R$\s]/g, "");
    if (!s) return 0;
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
    else if (/^\d{1,3}\.\d{3}$/.test(s)) s = s.replace(".", "");
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  }

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const store = {
    get(k, fallback) {
      try {
        const v = localStorage.getItem(k);
        return v ? JSON.parse(v) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    },
  };

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2200);
  }

  // ---------- Dados da loja (aparecem no orçamento) ----------
  const LOJA = {
    nome: "Moto Chefe Maringá",
    telefones: ["(44) 9 8838-1000", "(44) 3346-1866"],
    endereco: "Av. São Paulo, 451 - Sala 01 - Centro, Maringá/PR",
    site: "www.motochefemaringa.com.br",
  };

  const KEY_PRODUTOS = "mc-produtos-v5"; // v2 = tabela com à vista / 12x / 18x / 21x / gerência
  const KEY_TAXAS = "mc-taxas-v1";
  const KEY_RASCUNHO = "mc-rascunho-v1";

  // ---------- Taxas ----------
  const TAXAS_PADRAO = {
    maxParcelas: 21,
    semJurosAte: 12,
    faixa2Ate: 18,
    faixa2: 5, // %
    faixa3: 9.19, // %
  };
  let taxas = Object.assign({}, TAXAS_PADRAO, store.get(KEY_TAXAS, {}));

  function jurosPara(n) {
    if (n <= taxas.semJurosAte) return 0;
    if (n <= taxas.faixa2Ate) return taxas.faixa2;
    return taxas.faixa3;
  }

  // ---------- Produtos ----------
  let uid = Date.now();
  const novoId = () => "p" + (uid++).toString(36);

  const CAMPOS_PRECO = ["avista", "p12", "p18", "p21", "gerencia"];

  function produtosDoSite() {
    return (window.PRODUTOS_SITE || []).map((p) => {
      const o = { id: novoId(), nome: p.nome, categoria: p.categoria || "Outros" };
      CAMPOS_PRECO.forEach((k) => (o[k] = Number(p[k]) || 0));
      return o;
    });
  }

  // Copia dos valores de tabela de um produto (para guardar no item do orçamento)
  const tabelaDe = (p) => {
    const t = {};
    CAMPOS_PRECO.forEach((k) => (t[k] = Number(p[k]) || 0));
    return t;
  };

  let produtos = store.get(KEY_PRODUTOS, null);
  if (!Array.isArray(produtos) || !produtos.length) {
    produtos = produtosDoSite();
    store.set(KEY_PRODUTOS, produtos);
  }
  const salvarProdutos = () => store.set(KEY_PRODUTOS, produtos);

  // ---------- Estado do orçamento ----------
  function hojeMais(dias) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
  }

  const ESTADO_VAZIO = () => ({
    itens: [], // {id, nome, qtd, preco}
    cliente: { nome: "", fone: "", vendedor: "", validade: hojeMais(7), obs: "" },
    usarAvista: true,
    gerencia: false, // desconto gerência só quando selecionado
    usarPrazo: true,
    parcelas: 12,
    entrada: 0,
    totalPrazoManual: null, // null = calculado automaticamente
  });

  let st = Object.assign(ESTADO_VAZIO(), store.get(KEY_RASCUNHO, {}));
  // vendedor lembra entre orçamentos
  if (!st.cliente.vendedor) st.cliente.vendedor = store.get("mc-vendedor", "");

  const salvarRascunho = () => store.set(KEY_RASCUNHO, st);

  // ---------- Cálculo ----------
  // Fator de ajuste quando o vendedor muda o preço à vista do item:
  // os valores da tabela (prazo/gerência) acompanham na mesma proporção.
  const fator = (i) => (i.tab && i.tab.avista ? (Number(i.preco) || 0) / i.tab.avista : 1);

  function gerenciaUnit(i) {
    if (i.tab && i.tab.gerencia && i.tab.avista) return i.tab.gerencia * fator(i);
    return Number(i.preco) || 0;
  }

  // Valor TOTAL a prazo de 1 unidade para n parcelas
  function prazoUnit(i, n) {
    const t = i.tab;
    if (t && t.avista && t.p12) {
      const v = n <= 12 ? t.p12 : n <= 18 ? t.p18 : t.p21;
      if (v) return v * fator(i);
      // faixa sem valor na tabela: usa as taxas sobre o à vista
    }
    return (Number(i.preco) || 0) * (1 + jurosPara(n) / 100);
  }

  function calcular() {
    const itens = st.itens.filter((i) => (Number(i.qtd) || 0) > 0);
    const soma = (fn) => round2(itens.reduce((s, i) => s + i.qtd * fn(i), 0));

    const subtotal = soma((i) => Number(i.preco) || 0);
    const totalGerencia = soma(gerenciaUnit);
    const desconto = st.gerencia ? round2(subtotal - totalGerencia) : 0;
    const totalAvista = round2(subtotal - desconto);

    const n = Math.max(1, Math.min(st.parcelas, taxas.maxParcelas));
    const totalPrazoAuto = soma((i) => prazoUnit(i, n));
    const faltaFaixa = itens.filter((i) => i.tab && i.tab.avista && i.tab.p12 && !(n <= 12 ? i.tab.p12 : n <= 18 ? i.tab.p18 : i.tab.p21));
    const jurosPct = subtotal ? round2((totalPrazoAuto / subtotal - 1) * 100) : 0;
    const manual = st.totalPrazoManual != null;
    const totalPrazo = manual ? round2(st.totalPrazoManual) : totalPrazoAuto;
    const entrada = Math.min(round2(st.entrada), totalPrazo);
    const financiado = round2(totalPrazo - entrada);
    const parcela = round2(financiado / n);

    return { faltaFaixa, subtotal, totalGerencia, desconto, totalAvista, n, jurosPct, totalPrazoAuto, totalPrazo, manual, entrada, financiado, parcela };
  }

  // ---------- Renderização: itens ----------
  function renderItens() {
    const box = $("itens-lista");
    $("itens-vazio").hidden = st.itens.length > 0;
    box.innerHTML = st.itens
      .map(
        (i) => `
      <div class="item" data-id="${i.id}">
        <input class="item-nome" value="${esc(i.nome)}" placeholder="Descrição do produto" />
        <div class="qtd">
          <button class="qtd-btn" data-act="menos" aria-label="Diminuir">−</button>
          <input class="item-qtd" type="number" min="1" value="${i.qtd}" />
          <button class="qtd-btn" data-act="mais" aria-label="Aumentar">+</button>
        </div>
        <label class="money">
          <span>R$</span>
          <input class="item-preco" inputmode="decimal" value="${numFmt(i.preco)}" />
        </label>
        <strong class="item-total">${BRL(i.qtd * i.preco)}</strong>
        <button class="item-del" data-act="del" title="Remover">×</button>
      </div>`
      )
      .join("");
  }

  function atualizarTotaisItens() {
    document.querySelectorAll("#itens-lista .item").forEach((el) => {
      const it = st.itens.find((x) => x.id === el.dataset.id);
      if (it) el.querySelector(".item-total").textContent = BRL(it.qtd * it.preco);
    });
  }

  // ---------- Renderização: pagamento ----------
  function renderPagamento() {
    const c = calcular();
    $("r-subtotal").textContent = BRL(c.subtotal);

    $("desconto-avista").checked = st.gerencia;
    $("linha-desconto").hidden = !st.gerencia;
    $("r-desconto").textContent = "- " + BRL(c.desconto);
    $("r-avista").textContent = BRL(c.totalAvista);

    $("usar-avista").checked = st.usarAvista;
    $("usar-prazo").checked = st.usarPrazo;
    $("box-avista").classList.toggle("off", !st.usarAvista);
    $("box-prazo").classList.toggle("off", !st.usarPrazo);

    const sel = $("parcelas");
    if (sel.options.length !== taxas.maxParcelas) {
      sel.innerHTML = "";
      for (let i = 1; i <= taxas.maxParcelas; i++) {
        sel.add(new Option(`${i}x${i <= 12 ? " sem juros" : ""}`, i));
      }
    }
    sel.value = String(c.n);

    const tag = $("lbl-juros");
    if (c.manual) {
      tag.textContent = "valor manual";
      tag.className = "tag warn";
    } else {
      const faixa = c.n <= 12 ? "12x" : c.n <= 18 ? "18x" : "21x";
      tag.textContent = c.faltaFaixa.length ? `sem valor de ${faixa} na tabela` : `valor de ${faixa} da tabela`;
      tag.className = "tag" + (c.n > 12 || c.faltaFaixa.length ? " warn" : "");
    }
    $("btn-recalc-prazo").hidden = !c.manual;
    $("hint-prazo").textContent = c.manual
      ? `Calculado seria ${BRL(c.totalPrazoAuto)}. Clique em ↺ para voltar.`
      : c.faltaFaixa.length
      ? `${c.faltaFaixa.map((i) => i.nome).join(", ")} não tem valor de ${c.n <= 18 ? "18x" : "21x"} na tabela: digite o valor total a prazo.`
      : "Calculado automaticamente. Você pode digitar outro valor.";

    const tp = $("total-prazo");
    if (document.activeElement !== tp) tp.value = numFmt(c.totalPrazo);
    const en = $("entrada");
    if (document.activeElement !== en) en.value = c.entrada ? numFmt(c.entrada) : "";

    $("lbl-parcela").textContent = (c.entrada ? "Entrada + " : "") + `${c.n}x de`;
    $("r-parcela").textContent = BRL(c.parcela);
  }

  function render() {
    renderItens();
    renderPagamento();
    renderCliente();
  }

  function renderCliente() {
    $("cli-nome").value = st.cliente.nome;
    $("cli-fone").value = st.cliente.fone;
    $("cli-vendedor").value = st.cliente.vendedor;
    $("cli-validade").value = st.cliente.validade;
    $("cli-obs").value = st.cliente.obs;
  }

  // ---------- Itens: ações ----------
  function adicionarItem(prod) {
    const existente = prod && st.itens.find((i) => i.prodId === prod.id);
    if (existente) {
      existente.qtd += 1;
    } else {
      st.itens.push({
        id: novoId(),
        prodId: prod ? prod.id : null,
        nome: prod ? prod.nome : "",
        qtd: 1,
        preco: prod ? prod.avista : 0,
        tab: prod ? tabelaDe(prod) : null,
      });
    }
    salvarRascunho();
    renderItens();
    renderPagamento();
    if (prod && !prod.avista) toast("Esse produto está sem preço na lista. Digite o valor.");
  }

  $("itens-lista").addEventListener("input", (e) => {
    const el = e.target.closest(".item");
    if (!el) return;
    const it = st.itens.find((x) => x.id === el.dataset.id);
    if (!it) return;
    if (e.target.classList.contains("item-nome")) it.nome = e.target.value;
    if (e.target.classList.contains("item-qtd")) it.qtd = Math.max(0, parseInt(e.target.value, 10) || 0);
    if (e.target.classList.contains("item-preco")) it.preco = parseBR(e.target.value);
    salvarRascunho();
    atualizarTotaisItens();
    renderPagamento();
  });

  $("itens-lista").addEventListener(
    "blur",
    (e) => {
      if (e.target.classList.contains("item-preco")) {
        e.target.value = numFmt(parseBR(e.target.value));
      }
      if (e.target.classList.contains("item-qtd") && !(parseInt(e.target.value, 10) > 0)) {
        const it = st.itens.find((x) => x.id === e.target.closest(".item").dataset.id);
        it.qtd = 1;
        e.target.value = 1;
        salvarRascunho();
        atualizarTotaisItens();
        renderPagamento();
      }
    },
    true
  );

  $("itens-lista").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const el = btn.closest(".item");
    const idx = st.itens.findIndex((x) => x.id === el.dataset.id);
    if (idx < 0) return;
    const it = st.itens[idx];
    if (btn.dataset.act === "del") st.itens.splice(idx, 1);
    if (btn.dataset.act === "mais") it.qtd += 1;
    if (btn.dataset.act === "menos") it.qtd = Math.max(1, it.qtd - 1);
    salvarRascunho();
    renderItens();
    renderPagamento();
  });

  $("btn-item-avulso").addEventListener("click", () => {
    adicionarItem(null);
    const nomes = document.querySelectorAll("#itens-lista .item-nome");
    nomes[nomes.length - 1]?.focus();
  });

  // ---------- Busca de produtos ----------
  const busca = $("busca-produto");
  const resultados = $("busca-resultados");
  let resIdx = 0;
  let resLista = [];

  const normalizar = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");

  // Busca: todos os termos precisam aparecer; resultados com palavra inteira/início de palavra vêm primeiro
  function buscarProdutos(lista, q) {
    const termos = normalizar(q).split(/\s+/).filter(Boolean);
    return lista
      .map((p, i) => {
        const alvo = normalizar(p.nome + " " + p.categoria);
        if (!termos.every((t) => alvo.includes(t))) return null;
        const palavras = alvo.split(/[^a-z0-9]+/);
        const score = termos.reduce((s, t) => s + (palavras.includes(t) ? 2 : palavras.some((w) => w.startsWith(t)) ? 1 : 0), 0);
        return { p, i, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .map((x) => x.p);
  }
  const filtrarProdutos = (q) => buscarProdutos(produtos, q);

  function mostrarResultados() {
    resLista = filtrarProdutos(busca.value);
    resIdx = 0;
    if (!resLista.length) {
      resultados.innerHTML = `<li class="none">Nenhum produto encontrado. Use "+ Item avulso".</li>`;
    } else {
      resultados.innerHTML = resLista
        .map(
          (p, i) => `
        <li data-i="${i}" class="${i === 0 ? "sel" : ""}">
          <span>${esc(p.nome)} <small>${esc(p.categoria)}</small></span>
          <b>${p.avista ? BRL(p.avista) : '<em class="tag warn">sem preço</em>'}</b>
        </li>`
        )
        .join("");
    }
    resultados.hidden = false;
  }

  function escolher(i) {
    const p = resLista[i];
    if (!p) return;
    adicionarItem(p);
    busca.value = "";
    resultados.hidden = true;
    busca.blur();
  }

  busca.addEventListener("focus", mostrarResultados);
  busca.addEventListener("input", mostrarResultados);
  busca.addEventListener("keydown", (e) => {
    const lis = resultados.querySelectorAll("li[data-i]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!lis.length) return;
      resIdx = (resIdx + (e.key === "ArrowDown" ? 1 : -1) + lis.length) % lis.length;
      lis.forEach((li, i) => li.classList.toggle("sel", i === resIdx));
      lis[resIdx].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      escolher(resIdx);
    } else if (e.key === "Escape") {
      resultados.hidden = true;
      busca.blur();
    }
  });
  resultados.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li) {
      e.preventDefault();
      escolher(Number(li.dataset.i));
    }
  });
  busca.addEventListener("blur", () => setTimeout(() => (resultados.hidden = true), 120));

  // ---------- Cliente ----------
  [
    ["cli-nome", "nome"],
    ["cli-fone", "fone"],
    ["cli-vendedor", "vendedor"],
    ["cli-validade", "validade"],
    ["cli-obs", "obs"],
  ].forEach(([id, campo]) => {
    $(id).addEventListener("input", (e) => {
      st.cliente[campo] = e.target.value;
      if (campo === "vendedor") store.set("mc-vendedor", e.target.value);
      salvarRascunho();
    });
  });

  // ---------- Pagamento: eventos ----------
  $("desconto-avista").addEventListener("change", (e) => {
    st.gerencia = e.target.checked;
    salvarRascunho();
    renderPagamento();
  });
  $("usar-avista").addEventListener("change", (e) => {
    st.usarAvista = e.target.checked;
    salvarRascunho();
    renderPagamento();
  });
  $("usar-prazo").addEventListener("change", (e) => {
    st.usarPrazo = e.target.checked;
    salvarRascunho();
    renderPagamento();
  });
  $("parcelas").addEventListener("change", (e) => {
    st.parcelas = parseInt(e.target.value, 10) || 1;
    st.totalPrazoManual = null; // ao trocar parcelas, recalcula
    salvarRascunho();
    renderPagamento();
  });
  $("total-prazo").addEventListener("input", (e) => {
    st.totalPrazoManual = e.target.value.trim() === "" ? null : parseBR(e.target.value);
    salvarRascunho();
    renderPagamento();
  });
  $("total-prazo").addEventListener("blur", () => renderPagamento());
  $("entrada").addEventListener("input", (e) => {
    st.entrada = parseBR(e.target.value);
    salvarRascunho();
    renderPagamento();
  });
  $("entrada").addEventListener("blur", () => renderPagamento());
  $("btn-recalc-prazo").addEventListener("click", () => {
    st.totalPrazoManual = null;
    salvarRascunho();
    renderPagamento();
  });

  $("btn-limpar").addEventListener("click", () => {
    if (st.itens.length && !confirm("Começar um novo orçamento? Os dados atuais serão apagados.")) return;
    const vendedor = st.cliente.vendedor;
    st = ESTADO_VAZIO();
    st.cliente.vendedor = vendedor;
    salvarRascunho();
    render();
  });

  // ---------- Gerar orçamento ----------
  function validar() {
    const itens = st.itens.filter((i) => i.qtd > 0);
    if (!itens.length) {
      toast("Adicione pelo menos um produto.");
      busca.focus();
      return false;
    }
    if (itens.some((i) => !Number(i.preco))) {
      toast("Tem produto sem valor. Preencha antes de gerar.");
      return false;
    }
    const c = calcular();
    if (st.usarPrazo && c.faltaFaixa.length && !c.manual) {
      toast(`${c.faltaFaixa[0].nome} não tem valor de ${c.n <= 18 ? "18x" : "21x"}. Digite o total a prazo ou escolha menos parcelas.`);
      $("total-prazo").focus();
      return false;
    }
    if (!st.usarAvista && !st.usarPrazo) {
      toast("Marque À vista e/ou A prazo.");
      return false;
    }
    return true;
  }

  const dataBR = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  function numeroOrcamento() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  }

  function montarFolha() {
    const c = calcular();
    const cli = st.cliente;
    const itens = st.itens.filter((i) => i.qtd > 0);
    const hoje = new Date().toLocaleDateString("pt-BR");

    const linhas = itens
      .map(
        (i) => `
        <tr>
          <td>${esc(i.nome) || "Produto"}</td>
          <td class="c">${i.qtd}</td>
          <td class="r">${BRL(i.preco)}</td>
          <td class="r">${BRL(i.qtd * i.preco)}</td>
        </tr>`
      )
      .join("");

    const blocoAvista = st.usarAvista
      ? `<div class="opt">
          <div class="opt-title">À vista</div>
          ${
            st.gerencia && c.desconto > 0
              ? `<div class="opt-de">de <s>${BRL(c.subtotal)}</s> por</div>`
              : ""
          }
          <div class="opt-valor">${BRL(c.totalAvista)}</div>
          <div class="opt-obs">${st.gerencia && c.desconto > 0 ? "Condição especial · " : ""}PIX, dinheiro ou débito</div>
        </div>`
      : "";

    const blocoPrazo = st.usarPrazo
      ? `<div class="opt">
          <div class="opt-title">A prazo</div>
          ${c.entrada ? `<div class="opt-de">Entrada de ${BRL(c.entrada)} +</div>` : ""}
          <div class="opt-valor">${c.n}x de ${BRL(c.parcela)}</div>
          <div class="opt-obs">Total a prazo: ${BRL(c.totalPrazo)}${!c.manual && c.n <= 12 ? " · sem juros" : ""}</div>
        </div>`
      : "";

    $("sheet").innerHTML = `
      <header class="sh-head">
        <div class="sh-loja">
          <img src="moto-chefe-maringa2-19.webp" alt="Moto Chefe" />
          <div>
            <strong>${LOJA.nome}</strong>
            ${LOJA.telefones.map((t) => `<span>${t}</span>`).join("")}
            <span>${LOJA.endereco}</span>
            <a href="https://${LOJA.site}">${LOJA.site}</a>
          </div>
        </div>
        <div class="sh-title">
          <h1>Orçamento</h1>
          <div>Nº ${numeroOrcamento()} · Emitido em ${hoje}</div>
          ${cli.validade ? `<div>Válido até <b>${dataBR(cli.validade)}</b></div>` : ""}
        </div>
      </header>

      ${
        cli.nome || cli.fone
          ? `<section class="sh-cli">
          <div><span>Cliente</span><b>${esc(cli.nome) || "-"}</b></div>
          <div><span>Telefone</span><b>${esc(cli.fone) || "-"}</b></div>
          ${cli.vendedor ? `<div><span>Vendedor</span><b>${esc(cli.vendedor)}</b></div>` : ""}
        </section>`
          : ""
      }

      <table class="sh-tbl">
        <thead><tr><th>Produto</th><th class="c">Qtd.</th><th class="r">Valor unit.</th><th class="r">Total</th></tr></thead>
        <tbody>${linhas}</tbody>
        <tfoot><tr><td colspan="3">Valor dos produtos</td><td class="r">${BRL(c.subtotal)}</td></tr></tfoot>
      </table>

      <section class="sh-opts ${st.usarAvista && st.usarPrazo ? "two" : ""}">
        ${blocoAvista}${blocoPrazo}
      </section>

      ${cli.obs ? `<section class="sh-obs"><span>Observações</span><p>${esc(cli.obs).replace(/\n/g, "<br>")}</p></section>` : ""}

      <footer class="sh-foot">
        ${LOJA.nome} · ${LOJA.telefones.join(" · ")} · ${LOJA.site}<br />
        ${LOJA.endereco}<br />
        Valores sujeitos a alteração após a validade do orçamento.
      </footer>`;
  }

  function textoWhats() {
    const c = calcular();
    const cli = st.cliente;
    const itens = st.itens.filter((i) => i.qtd > 0);
    const l = [];
    l.push("*ORÇAMENTO - MOTO CHEFE MARINGÁ*");
    if (cli.nome) l.push(`Cliente: ${cli.nome}`);
    l.push("");
    itens.forEach((i) => l.push(`• ${i.qtd}x ${i.nome || "Produto"} - ${BRL(i.qtd * i.preco)}`));
    l.push("");
    if (st.usarAvista) {
      l.push(
        st.gerencia && c.desconto > 0
          ? `*À vista:* ~${BRL(c.subtotal)}~ por *${BRL(c.totalAvista)}* (condição especial)`
          : `*À vista:* ${BRL(c.totalAvista)}`
      );
    }
    if (st.usarPrazo) {
      l.push(
        `*A prazo:* ${c.entrada ? "entrada de " + BRL(c.entrada) + " + " : ""}${c.n}x de ${BRL(c.parcela)} (total ${BRL(c.totalPrazo)}${!c.manual && c.n <= 12 ? ", sem juros" : ""})`
      );
    }
    if (cli.validade) l.push(`\nVálido até ${dataBR(cli.validade)}`);
    if (cli.obs) l.push(`Obs.: ${cli.obs}`);
    if (cli.vendedor) l.push(`\nAtendimento: ${cli.vendedor}`);
    l.push("");
    l.push(`*${LOJA.nome}*`);
    l.push(`📞 ${LOJA.telefones.join(" / ")}`);
    l.push(`📍 ${LOJA.endereco}`);
    l.push(`🌐 ${LOJA.site}`);
    return l.join("\n");
  }

  async function copiarWhats() {
    if (!validar()) return;
    const txt = textoWhats();
    try {
      await navigator.clipboard.writeText(txt);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Texto copiado! É só colar no WhatsApp.");
  }

  $("btn-gerar").addEventListener("click", () => {
    if (!validar()) return;
    montarFolha();
    $("modal").hidden = false;
    document.body.classList.add("no-scroll");
  });
  $("btn-fechar").addEventListener("click", () => {
    $("modal").hidden = true;
    document.body.classList.remove("no-scroll");
  });
  $("btn-imprimir").addEventListener("click", () => {
    const nome = (st.cliente.nome || "cliente").trim().replace(/[^\p{L}\p{N} _-]/gu, "");
    const tituloAntigo = document.title;
    document.title = `Orçamento Moto Chefe - ${nome}`;
    window.print();
    setTimeout(() => (document.title = tituloAntigo), 500);
  });
  $("btn-whats").addEventListener("click", copiarWhats);
  $("btn-whats-2").addEventListener("click", copiarWhats);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("modal").hidden) $("btn-fechar").click();
  });

  // ---------- Aba Produtos ----------
  function renderCategorias() {
    const sel = $("filtro-categoria");
    const atual = sel.value;
    const cats = [...new Set(produtos.map((p) => p.categoria))].sort();
    sel.innerHTML = `<option value="">Todas as categorias</option>` + cats.map((c) => `<option>${esc(c)}</option>`).join("");
    sel.value = cats.includes(atual) ? atual : "";
  }

  function renderTabelaProdutos() {
    const q = $("filtro-produtos").value;
    const cat = $("filtro-categoria").value;
    const lista = filtrarProdutos(q).filter((p) => !cat || p.categoria === cat);
    $("tbl-produtos").innerHTML = lista.length
      ? lista
          .map(
            (p) => `
        <tr data-id="${p.id}">
          <td><input class="tp-nome" value="${esc(p.nome)}" /></td>
          <td><input class="tp-cat" value="${esc(p.categoria)}" list="lista-cats" /></td>
          ${CAMPOS_PRECO.map(
            (k) => `
          <td class="num">
            <input class="tp-preco ${k === "avista" && !p.avista ? "vazio" : ""}" data-f="${k}" inputmode="decimal"
              value="${p[k] ? numFmt(p[k]) : ""}" placeholder="${k === "avista" ? "preencher" : "—"}" />
          </td>`
          ).join("")}
          <td class="acts">
            <button class="btn small ghost" data-act="add">+ Orçamento</button>
            <button class="item-del" data-act="del" title="Excluir">×</button>
          </td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="8" class="empty">Nenhum produto.</td></tr>`;

    let dl = $("lista-cats");
    if (!dl) {
      dl = document.createElement("datalist");
      dl.id = "lista-cats";
      document.body.appendChild(dl);
    }
    dl.innerHTML = [...new Set(produtos.map((p) => p.categoria))].map((c) => `<option value="${esc(c)}">`).join("");
  }

  $("filtro-produtos").addEventListener("input", renderTabelaProdutos);
  $("filtro-categoria").addEventListener("change", renderTabelaProdutos);

  $("tbl-produtos").addEventListener("input", (e) => {
    const tr = e.target.closest("tr[data-id]");
    const p = tr && produtos.find((x) => x.id === tr.dataset.id);
    if (!p) return;
    if (e.target.classList.contains("tp-nome")) p.nome = e.target.value;
    if (e.target.classList.contains("tp-cat")) p.categoria = e.target.value || "Outros";
    if (e.target.classList.contains("tp-preco")) {
      p[e.target.dataset.f] = parseBR(e.target.value);
      if (e.target.dataset.f === "avista") e.target.classList.toggle("vazio", !p.avista);
    }
    salvarProdutos();
  });
  $("tbl-produtos").addEventListener(
    "blur",
    (e) => {
      if (e.target.classList.contains("tp-preco") && e.target.value) {
        e.target.value = numFmt(parseBR(e.target.value));
      }
      if (e.target.classList.contains("tp-cat")) renderCategorias();
    },
    true
  );
  $("tbl-produtos").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const tr = btn.closest("tr[data-id]");
    const p = produtos.find((x) => x.id === tr.dataset.id);
    if (!p) return;
    if (btn.dataset.act === "del") {
      if (!confirm(`Excluir "${p.nome}" da lista?`)) return;
      produtos = produtos.filter((x) => x !== p);
      salvarProdutos();
      renderCategorias();
      renderTabelaProdutos();
    }
    if (btn.dataset.act === "add") {
      adicionarItem(p);
      toast(`"${p.nome}" adicionado ao orçamento.`);
    }
  });

  $("btn-novo-produto").addEventListener("click", () => {
    const cat = $("filtro-categoria").value || "Outros";
    const p = { id: novoId(), nome: "Novo produto", categoria: cat, avista: 0, p12: 0, p18: 0, p21: 0, gerencia: 0 };
    produtos.unshift(p);
    salvarProdutos();
    $("filtro-produtos").value = "";
    renderCategorias();
    renderTabelaProdutos();
    const input = document.querySelector(`tr[data-id="${p.id}"] .tp-nome`);
    input?.focus();
    input?.select();
  });

  $("btn-restaurar").addEventListener("click", () => {
    if (!confirm("Voltar a lista e os preços para os do site? Suas edições na lista serão perdidas.")) return;
    produtos = produtosDoSite();
    salvarProdutos();
    renderCategorias();
    renderTabelaProdutos();
    toast("Lista restaurada.");
  });

  // ---------- Aba Taxas ----------
  const camposTaxas = [
    ["tx-max", "maxParcelas", false],
    ["tx-semjuros", "semJurosAte", false],
    ["tx-faixa2-ate", "faixa2Ate", false],
    ["tx-faixa2", "faixa2", true],
    ["tx-faixa3", "faixa3", true],
  ];
  function renderTaxas() {
    camposTaxas.forEach(([id, k, dec]) => {
      if (document.activeElement !== $(id)) $(id).value = dec ? String(taxas[k]).replace(".", ",") : taxas[k];
    });
    $("lbl-faixa2").textContent = taxas.faixa2Ate;
  }
  camposTaxas.forEach(([id, k, dec]) => {
    $(id).addEventListener("input", (e) => {
      let v = dec ? parseBR(e.target.value) : parseInt(e.target.value, 10) || 0;
      if (!dec) v = Math.max(1, Math.min(36, v));
      taxas[k] = v;
      if (taxas.faixa2Ate < taxas.semJurosAte) taxas.faixa2Ate = taxas.semJurosAte;
      store.set(KEY_TAXAS, taxas);
      $("lbl-faixa2").textContent = taxas.faixa2Ate;
      const s = $("tx-salvo");
      s.hidden = false;
      clearTimeout(s._t);
      s._t = setTimeout(() => (s.hidden = true), 1200);
      renderPagamento();
    });
    $(id).addEventListener("blur", renderTaxas);
  });
  $("btn-taxas-padrao").addEventListener("click", () => {
    taxas = Object.assign({}, TAXAS_PADRAO);
    store.set(KEY_TAXAS, taxas);
    renderTaxas();
    renderPagamento();
    toast("Taxas restauradas.");
  });

  // ---------- Abas ----------
  document.querySelectorAll(".tab[data-view]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab[data-view]").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + tab.dataset.view));
      if (tab.dataset.view === "produtos") {
        renderCategorias();
        renderTabelaProdutos();
      }
      if (tab.dataset.view === "taxas") renderTaxas();
      if (tab.dataset.view === "orcamento") {
        renderItens();
        renderPagamento();
      }
    });
  });

  // ---------- Compartilhado com cotacao.js ----------
  window.MC = { getProdutos: () => produtos, buscarProdutos, BRL, numFmt, parseBR, esc, store, toast, LOJA, hojeMais, dataBR, normalizar };

  // ---------- Início ----------
  const dt = window.PRODUTOS_SITE_ATUALIZADO_EM || "";
  $("lbl-data-site").textContent = dataBR(dt);
  render();
})();
