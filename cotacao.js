// Calculadora Moto Chefe — Aba "Cotação" (PDF com fotos, ficha técnica e vídeos)
(function () {
  "use strict";
  const MC = window.MC;
  if (!MC) return;
  const { BRL, numFmt, parseBR, esc, store, toast, LOJA, hojeMais, dataBR } = MC;
  const $ = (id) => document.getElementById(id);
  const DET = window.PRODUTOS_DETALHES || {};
  const KEY = "mc-cotacao-v1";

  const SOBRE =
    "A Moto Chefe é uma marca brasileira de veículos elétricos leves, fundada em 2019, com matriz no Rio de Janeiro. " +
    "Seus modelos são produzidos em fábrica própria no Polo Industrial de Manaus (AM). A marca está presente em 20 estados " +
    "e mantém estoque de peças de reposição para pronta entrega, com assistência técnica pela rede de lojas autorizadas.";

  let uid = Date.now();
  const novoId = () => "c" + (uid++).toString(36);

  const VAZIO = () => ({
    itens: [], // {id, nome, qtd, valor, tabela}
    cliente: "",
    finalidade: "",
    vendedor: store.get("mc-vendedor", ""),
    vendedorFone: store.get("mc-vendedor-fone", ""),
    pagamento: "À vista (PIX, dinheiro ou débito)",
    pagamentoOutro: "",
    parcelas: 18,
    validade: hojeMais(7),
    obs: "",
    mostrarTotal: true,
    mostrarSobre: true,
  });
  let ct = Object.assign(VAZIO(), store.get(KEY, {}));
  const salvar = () => store.set(KEY, ct);

  // ---------- Itens ----------
  function renderItens() {
    $("cot-vazio").hidden = ct.itens.length > 0;
    $("cot-itens").innerHTML = ct.itens
      .map((i) => {
        const especial = i.tabela && Math.abs(i.valor - i.tabela) > 0.004;
        return `
      <div class="item cot-item" data-id="${i.id}">
        <div class="cot-nome">
          <strong>${esc(i.nome)}</strong>
          <small>${
            especial
              ? `<span class="tag warn">condição especial</span> tabela à vista: ${BRL(i.tabela)} · <a href="#" data-act="reset">voltar</a>`
              : i.tabela
              ? "preço à vista da tabela"
              : '<span class="tag warn">sem preço na tabela</span>'
          }${DET[i.nome] && DET[i.nome].foto ? "" : ' · <span class="tag warn">sem foto</span>'}${
            modo() === "avista" ? "" : (() => { const t = totalCartao(i); return t == null ? " · cartão: sob consulta" : ` · cartão: ${nParc()}x de ${BRL(parcela(t))} (total ${BRL(t)})`; })()
          }</small>
        </div>
        <div class="qtd">
          <button class="qtd-btn" data-act="menos" aria-label="Diminuir">−</button>
          <input class="item-qtd" type="number" min="1" value="${i.qtd}" />
          <button class="qtd-btn" data-act="mais" aria-label="Aumentar">+</button>
        </div>
        <label class="money ${especial ? "especial" : ""}">
          <span>R$</span>
          <input class="item-preco" inputmode="decimal" value="${numFmt(i.valor)}" />
        </label>
        <button class="item-del" data-act="del" title="Remover">×</button>
      </div>`;
      })
      .join("");
    renderCheck();
  }

  function renderCheck() {
    const semFoto = ct.itens.filter((i) => !(DET[i.nome] && DET[i.nome].foto)).length;
    const semVideo = ct.itens.filter((i) => !(DET[i.nome] && DET[i.nome].video)).length;
    const l = [];
    l.push(`<div><span>Modelos</span><b>${ct.itens.length}</b></div>`);
    if (semFoto) l.push(`<div class="warn">${semFoto} sem foto cadastrada</div>`);
    if (semVideo) l.push(`<div class="warn">${semVideo} sem vídeo cadastrado</div>`);
    $("cot-check").innerHTML = l.join("");
  }

  function adicionar(p) {
    if (ct.itens.some((i) => i.nome === p.nome)) {
      toast("Esse produto já está na cotação.");
      return;
    }
    ct.itens.push({ id: novoId(), nome: p.nome, qtd: 1, valor: p.avista || 0, tabela: p.avista || 0 });
    salvar();
    renderItens();
    if (!p.avista) toast("Produto sem preço na tabela: digite o valor.");
  }

  $("cot-itens").addEventListener("input", (e) => {
    const el = e.target.closest(".cot-item");
    const it = el && ct.itens.find((x) => x.id === el.dataset.id);
    if (!it) return;
    if (e.target.classList.contains("item-qtd")) it.qtd = Math.max(0, parseInt(e.target.value, 10) || 0);
    if (e.target.classList.contains("item-preco")) it.valor = parseBR(e.target.value);
    salvar();
  });
  $("cot-itens").addEventListener(
    "blur",
    (e) => {
      const el = e.target.closest(".cot-item");
      const it = el && ct.itens.find((x) => x.id === el.dataset.id);
      if (!it) return;
      if (e.target.classList.contains("item-qtd") && !(it.qtd > 0)) it.qtd = 1;
      salvar();
      renderItens();
    },
    true
  );
  $("cot-itens").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    e.preventDefault();
    const el = btn.closest(".cot-item");
    const idx = ct.itens.findIndex((x) => x.id === el.dataset.id);
    const it = ct.itens[idx];
    if (!it) return;
    if (btn.dataset.act === "del") ct.itens.splice(idx, 1);
    if (btn.dataset.act === "mais") it.qtd += 1;
    if (btn.dataset.act === "menos") it.qtd = Math.max(1, it.qtd - 1);
    if (btn.dataset.act === "reset") it.valor = it.tabela;
    salvar();
    renderItens();
  });

  // ---------- Busca ----------
  const busca = $("cot-busca");
  const res = $("cot-resultados");
  let lista = [];
  let sel = 0;
  function mostrar() {
    lista = MC.buscarProdutos(MC.getProdutos(), busca.value);
    sel = 0;
    res.innerHTML = lista.length
      ? lista
          .map(
            (p, i) => `<li data-i="${i}" class="${i === 0 ? "sel" : ""}">
          <span>${esc(p.nome)} <small>${esc(p.categoria)}${DET[p.nome] && DET[p.nome].foto ? " · com foto" : ""}</small></span>
          <b>${p.avista ? BRL(p.avista) : '<em class="tag warn">sem preço</em>'}</b></li>`
          )
          .join("")
      : `<li class="none">Nenhum produto encontrado.</li>`;
    res.hidden = false;
  }
  function escolher(i) {
    if (!lista[i]) return;
    adicionar(lista[i]);
    busca.value = "";
    res.hidden = true;
    busca.blur();
  }
  busca.addEventListener("focus", mostrar);
  busca.addEventListener("input", mostrar);
  busca.addEventListener("keydown", (e) => {
    const lis = res.querySelectorAll("li[data-i]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!lis.length) return;
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + lis.length) % lis.length;
      lis.forEach((li, i) => li.classList.toggle("sel", i === sel));
      lis[sel].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      escolher(sel);
    } else if (e.key === "Escape") {
      res.hidden = true;
      busca.blur();
    }
  });
  res.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li) {
      e.preventDefault();
      escolher(Number(li.dataset.i));
    }
  });
  busca.addEventListener("blur", () => setTimeout(() => (res.hidden = true), 120));

  // ---------- Campos ----------
  const CAMPOS = [
    ["cot-cliente", "cliente"],
    ["cot-finalidade", "finalidade"],
    ["cot-vendedor", "vendedor"],
    ["cot-vendedor-fone", "vendedorFone"],
    ["cot-pag-outro", "pagamentoOutro"],
    ["cot-validade", "validade"],
    ["cot-obs", "obs"],
  ];
  function renderCampos() {
    CAMPOS.forEach(([id, k]) => ($(id).value = ct[k] || ""));
    const sel = $("cot-pagamento");
    const opcoes = [...sel.options].map((o) => o.value);
    sel.value = opcoes.includes(ct.pagamento) ? ct.pagamento : "__outro";
    $("cot-pag-outro-wrap").hidden = sel.value !== "__outro";
    $("cot-parcelas").value = String(nParc());
    $("cot-parcelas-wrap").hidden = modo() === "avista";
    $("cot-mostrar-total").checked = ct.mostrarTotal;
    $("cot-mostrar-sobre").checked = ct.mostrarSobre;
  }
  CAMPOS.forEach(([id, k]) =>
    $(id).addEventListener("input", (e) => {
      ct[k] = e.target.value;
      if (k === "vendedor") store.set("mc-vendedor", e.target.value);
      if (k === "vendedorFone") store.set("mc-vendedor-fone", e.target.value);
      salvar();
    })
  );
  $("cot-pagamento").addEventListener("change", (e) => {
    ct.pagamento = e.target.value;
    $("cot-pag-outro-wrap").hidden = e.target.value !== "__outro";
    if (e.target.value === "__outro") $("cot-pag-outro").focus();
    $("cot-parcelas-wrap").hidden = modo() === "avista";
    salvar();
    renderItens();
  });
  (function () {
    const sp = $("cot-parcelas");
    for (let i = 1; i <= 21; i++) sp.add(new Option(`${i}x${i <= 12 ? " (valor de 12x)" : i <= 18 ? " (valor de 18x)" : " (valor de 21x)"}`, i));
    sp.addEventListener("change", (e) => {
      ct.parcelas = parseInt(e.target.value, 10) || 18;
      salvar();
      renderItens();
    });
  })();
  $("cot-mostrar-total").addEventListener("change", (e) => ((ct.mostrarTotal = e.target.checked), salvar()));
  $("cot-mostrar-sobre").addEventListener("change", (e) => ((ct.mostrarSobre = e.target.checked), salvar()));

  $("cot-limpar").addEventListener("click", () => {
    if (ct.itens.length && !confirm("Começar uma nova cotação? Os dados atuais serão apagados.")) return;
    ct = VAZIO();
    salvar();
    renderCampos();
    renderItens();
  });

  // ---------- Folha (PDF) ----------
  const pagamentoTexto = () => {
    const base = ct.pagamento === "__outro" ? ct.pagamentoOutro || "A combinar" : ct.pagamento;
    const m = modo();
    if (m === "ambos") return `À vista (PIX, dinheiro ou débito) ou em até ${nParc()}x no cartão de crédito`;
    if (m === "cartao") return `Cartão de crédito em ${nParc()}x`;
    return base;
  };

  // avista = só preço à vista · ambos = à vista + parcelas · cartao = total no cartão + parcelas
  function modo() {
    if (ct.pagamento === "À vista ou parcelado no cartão") return "ambos";
    if (ct.pagamento === "Cartão de crédito") return "cartao";
    return "avista";
  }
  const nParc = () => Math.max(1, Math.min(21, parseInt(ct.parcelas, 10) || 18));

  // Total no cartão de 1 unidade: valor de 12x / 18x / 21x da tabela (ajustado se houver condição especial)
  function totalCartao(i) {
    const p = MC.getProdutos().find((x) => x.nome === i.nome);
    if (!p) return null;
    const n = nParc();
    const v = n <= 12 ? p.p12 : n <= 18 ? p.p18 : p.p21;
    if (!v) return null;
    const fator = i.tabela ? i.valor / i.tabela : 1;
    return Math.round(v * fator * 100) / 100;
  }
  const parcela = (total) => Math.round((total / nParc()) * 100) / 100;

  function precoHTML(i) {
    const m = modo();
    const especial = i.tabela && i.valor < i.tabela - 0.004;
    const avista = `<div class="cs-preco"><small>${especial ? "CONDIÇÃO ESPECIAL À VISTA" : "À VISTA"}</small>${BRL(i.valor)}</div>`;
    if (m === "avista") return avista;
    const t = totalCartao(i);
    const n = nParc();
    if (t == null) return avista + `<div class="cs-parc">Parcelamento no cartão sob consulta</div>`;
    if (m === "ambos")
      return avista + `<div class="cs-parc">ou <b>${n}x de ${BRL(parcela(t))}</b> no cartão <span>(total ${BRL(t)})</span></div>`;
    return `<div class="cs-preco"><small>NO CARTÃO</small>${n}x de ${BRL(parcela(t))}</div><div class="cs-parc">Total no cartão: <b>${BRL(t)}</b></div>`;
  }

  function cardHTML(i, n) {
    const d = DET[i.nome] || {};
    const ficha = (d.ficha || []).map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join("");
    const links = [
      d.video ? `<a href="${esc(d.video)}">▶ Ver vídeo no YouTube</a>` : "",
      d.site ? `<a href="${esc(d.site)}">Ver no site</a>` : "",
    ].join("");
    return `
      <article class="cs-card">
        <div class="cs-foto">${d.foto ? `<img src="${esc(d.foto)}" alt="${esc(i.nome)}" />` : "<span>foto indisponível</span>"}</div>
        <div>
          <div class="cs-num">MODELO ${String(n).padStart(2, "0")}</div>
          <h2>${esc(i.nome)}</h2>
          ${precoHTML(i)}
          ${ficha ? `<ul class="cs-ficha">${ficha}</ul>` : ""}
          ${links ? `<div class="cs-links">${links}</div>` : ""}
        </div>
      </article>`;
  }

  function montar() {
    const itens = ct.itens.filter((i) => i.qtd > 0);
    const hoje = new Date().toLocaleDateString("pt-BR");
    const info = [
      ["Cliente", ct.cliente],
      ["Finalidade", ct.finalidade],
      ["Emissão", hoje],
      ["Validade", dataBR(ct.validade)],
    ]
      .filter((x) => x[1])
      .map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`)
      .join("");
    const vendedor = ct.vendedor
      ? `<div><span>Atendimento</span><b>${esc(ct.vendedor)}${ct.vendedorFone ? " · " + esc(ct.vendedorFone) : ""}</b></div>`
      : "";
    const m = modo(), np = nParc();
    let cab;
    if (m === "avista") cab = ["Valor unitário"].concat(ct.mostrarTotal ? ["Total"] : []);
    else if (m === "ambos") cab = ["À vista (un.)", `${np}x de (un.)`, "Total no cartão (un.)"].concat(ct.mostrarTotal ? ["Total à vista"] : []);
    else cab = [`${np}x de (un.)`, "Total no cartão (un.)"].concat(ct.mostrarTotal ? ["Total no cartão"] : []);
    const linhas = itens
      .map((i) => {
        const t = totalCartao(i);
        const tc = (v) => (t == null ? "sob consulta" : BRL(v));
        let cols;
        if (m === "avista") cols = [BRL(i.valor)].concat(ct.mostrarTotal ? [BRL(i.qtd * i.valor)] : []);
        else if (m === "ambos") cols = [BRL(i.valor), tc(t && parcela(t)), tc(t)].concat(ct.mostrarTotal ? [BRL(i.qtd * i.valor)] : []);
        else cols = [tc(t && parcela(t)), tc(t)].concat(ct.mostrarTotal ? [tc(t && i.qtd * t)] : []);
        return `<tr><td>${esc(i.nome)}</td><td class="c">${i.qtd}</td>${cols.map((c) => `<td class="r">${c}</td>`).join("")}</tr>`;
      })
      .join("");
    const n = itens.length;
    const intro =
      n === 1
        ? "Segue a cotação do modelo abaixo, com foto, ficha técnica e valor."
        : `Segue a cotação de ${n} modelos elétricos, com foto, ficha técnica e valor de cada um.`;

    $("cot-sheet").innerHTML = `
      <header class="cs-head">
        <img src="fotos/logo-branca.png" alt="Moto Chefe Maringá" />
        <div class="cs-head-r">
          <h1>COTAÇÃO</h1>
          <p>${LOJA.telefones.join(" · ")}<br />${esc(LOJA.endereco)}<br /><a href="https://${LOJA.site}">${LOJA.site}</a></p>
        </div>
      </header>
      <div class="cs-info">${info}${vendedor}</div>
      <p class="cs-intro">${intro}</p>
      ${itens.map((i, k) => cardHTML(i, k + 1)).join("")}
      <section class="cs-resumo">
        <h3>Resumo da cotação</h3>
        <table>
          <thead><tr><th>Modelo</th><th class="c">Qtd.</th>${cab.map((h) => `<th class="r">${h}</th>`).join("")}</tr></thead>
          <tbody>${linhas}</tbody>
        </table>
        <div class="cs-cond">
          <p><b>Pagamento:</b> ${esc(pagamentoTexto())}</p>
          ${ct.validade ? `<p><b>Validade:</b> ${dataBR(ct.validade)}</p>` : ""}
          ${ct.obs ? `<p><b>Observações:</b> ${esc(ct.obs).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="cs-mini">Fotos e fichas técnicas conforme ${LOJA.site}. Autonomia varia com peso, trajeto e velocidade.</p>
        </div>
      </section>
      ${ct.mostrarSobre ? `<section class="cs-sobre"><h4>Sobre a Moto Chefe — fabricação nacional</h4><p>${SOBRE}</p></section>` : ""}
      <footer class="cs-foot">${esc(LOJA.nome)} · ${LOJA.telefones.join(" · ")} · ${LOJA.site}</footer>`;
  }

  $("cot-gerar").addEventListener("click", () => {
    const itens = ct.itens.filter((i) => i.qtd > 0);
    if (!itens.length) return toast("Adicione pelo menos um produto."), busca.focus();
    if (itens.some((i) => !i.valor)) return toast("Tem produto sem valor. Preencha antes de gerar.");
    montar();
    $("modal-cot").hidden = false;
    document.body.classList.add("no-scroll", "print-cot");
  });
  const fechar = () => {
    $("modal-cot").hidden = true;
    document.body.classList.remove("no-scroll", "print-cot");
  };
  $("cot-fechar").addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("modal-cot").hidden) fechar();
  });
  $("cot-imprimir").addEventListener("click", () => {
    const antigo = document.title;
    const nome = (ct.cliente || "cliente").trim().replace(/[^\p{L}\p{N} _-]/gu, "");
    document.title = `Cotação Moto Chefe - ${nome}`;
    // espera as fotos carregarem antes de abrir a impressão
    const imgs = [...document.querySelectorAll("#cot-sheet img")];
    Promise.all(imgs.map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = im.onerror = r))))).then(() => {
      window.print();
      setTimeout(() => (document.title = antigo), 500);
    });
  });

  // Atualiza ao abrir a aba
  document.querySelector('.tab[data-view="cotacao"]').addEventListener("click", () => {
    renderCampos();
    renderItens();
  });

  renderCampos();
  renderItens();
})();
