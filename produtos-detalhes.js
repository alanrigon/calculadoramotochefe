/**
 * DETALHES DOS PRODUTOS PARA A COTAÇÃO (PDF)
 * =====================================================================
 * A chave é o NOME do produto, igual ao de produtos-site.js.
 *
 *   foto   = arquivo da foto na pasta fotos/ (fundo branco, quadrada, ~800px)
 *   video  = link do vídeo no YouTube
 *   site   = página do produto em motochefemaringa.com.br
 *   ficha  = linhas da ficha técnica [rótulo, valor] (aparecem nessa ordem)
 *
 * Fichas e vídeos puxados de motochefemaringa.com.br em 07/12/2026.
 * Produto sem foto: o PDF mostra um espaço "foto indisponível".
 */
window.PRODUTOS_DETALHES = (function () {
  const SITE = "https://www.motochefemaringa.com.br";
  const yt = (id) => "https://www.youtube.com/watch?v=" + id;
  const ficha = (pot, vel, aut, bat, carga, extras) =>
    [
      ["Potência", pot],
      ["Velocidade máxima", vel],
      ["Autonomia", aut],
      ["Bateria", bat],
      ["Carga máxima", carga],
      ...(extras || []),
    ].filter((l) => l[1]);
  // Confirmado pela loja para X12, GIGA e JET (07/12/2026)
  const IP67_GARANTIA = [
    ["Resistência à água", "IP67 (à prova d'água)"],
    ["Garantia", "2 anos"],
  ];

  return {
    // ---- Patinetes ----
    "Patinete Elétrico P8 350W": {
      foto: "",
      video: yt("S_tEkfcL6_k"),
      site: SITE + "/patinetes/patinete-eletrico-p8-350w-dobravel-ate-120kg-infantil-adulto-moto-chefe",
      ficha: ficha("350 W", "25 km/h", "até 20 km", "lítio 36 V 7,8 Ah", "120 kg"),
    },
    "Patinete Elétrico P10 500W c/ Banco": {
      foto: "",
      video: yt("TYFc-7W88L4"),
      site: SITE + "/patinetes/patinete-eletrico-p10-800w-dobravel-ate-120kg-c-banco-moto-chefe",
      ficha: ficha("500 W", "32 km/h", "até 35 km", "lítio 48 V 11 Ah", "120 kg"),
    },

    // ---- Bicicletas ----
    "Bicicleta Elétrica PITICA 600W": {
      foto: "fotos/pitica.jpg",
      video: yt("YEiMhNugThg"),
      site: SITE + "/todos/bicicleta-eletrica-pitica-600w-sem-cnh-moto-chefe",
      ficha: ficha("600 W", "32 km/h", "30 a 35 km", "lítio 48 V 15 Ah, removível", "130 kg"),
    },
    "Bicicleta Elétrica JOY SUPER 800W": {
      foto: "fotos/joy-super.jpg",
      video: yt("aVtpPKCkglE"),
      site: SITE + "/autopropelido/bicleta-eletrica-joy-super-800w-sem-cnh-moto-chefe",
      ficha: ficha("800 W", "32 km/h", "40 a 50 km", "lítio 60 V 20 Ah, removível", "150 kg"),
    },
    "Bicicleta Elétrica BOB 1000W": {
      foto: "fotos/bob.jpg",
      video: yt("9bWGq6RWZMY"),
      site: SITE + "/autopropelido/bicicleta-eletrica-bob-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "40 a 50 km", "lítio 60 V 20 Ah, removível", "180 kg"),
    },

    // ---- Motos ----
    "Moto Elétrica SOMA 1000W": {
      foto: "fotos/soma.jpg",
      video: yt("5VAhcD2Y0cI"),
      site: SITE + "/autopropelido/moto-eletrica-soma-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 20 Ah, removível", "180 kg"),
    },
    "Moto Elétrica RET 1000W": {
      foto: "",
      video: yt("5_4yj448in8"),
      site: SITE + "/autopropelido/bicicleta-eletrica-ret-1000w-sem-cnh-ventane-motors",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 20 Ah", "180 kg"),
    },
    "Moto Elétrica JET 1000W": {
      foto: "fotos/jet.jpg",
      video: yt("VxVLIWsJzpA"),
      site: SITE + "/autopropelido/moto-eletrica-jet-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 20 Ah, removível", "180 kg", IP67_GARANTIA),
    },
    "Moto Elétrica JET MAX 1000W": {
      foto: "fotos/jet-max.jpg",
      video: yt("Xi6qEOCAbo8"),
      site: SITE + "/autopropelido/moto-eletrica-jet-max-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W (pico 3.000 W)", "32 km/h", "até 60 km", "lítio 60 V 30 Ah", "180 kg"),
    },
    "Moto Elétrica R10 1000W - Ronaldinho": {
      foto: "",
      video: "",
      site: SITE + "/autopropelido/moto-eletrica-r10-1000w-sem-cnh-ronaldinho-motochefe",
      ficha: ficha("1.000 W (pico 3.000 W)", "32 km/h", "até 70 km", "lítio ferro fosfato 60 V 30 Ah", "160 kg"),
    },
    "Moto Elétrica ROMA 3000W (Ventane)": {
      foto: "fotos/roma.jpg",
      video: yt("MAsT9ro7GGs"),
      site: SITE + "/motos/moto-eletrica-roma-3000w-ventane-motors",
      ficha: ficha("3.000 W", "75 km/h", "até 50 km", "lítio 72 V 25 Ah, removível", "200 kg"),
    },

    // ---- Scooters ----
    "Scooter Elétrica MIA 1000W": {
      foto: "fotos/mia.jpg",
      video: yt("eKUs5MuzV7c"),
      site: SITE + "/autopropelido/mia-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 20 Ah", "180 kg"),
    },
    "Scooter Elétrica X12 1000W": {
      foto: "fotos/x12.jpg",
      video: yt("22akVfcta-c"),
      site: SITE + "/autopropelido/scooter-eletrica-x12-1000w-32kmh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 20 Ah, removível", "180 kg", IP67_GARANTIA),
    },
    "Scooter Elétrica SOFIA 1000W": {
      foto: "fotos/sofia.jpg",
      video: yt("6_Bnh01qIR0"),
      site: SITE + "/autopropelido/scooter-eletrica-sofia-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 45 km", "lítio 60 V 25 Ah", "180 kg"),
    },
    "Scooter Elétrica GIGA 1000W": {
      foto: "fotos/giga.jpg",
      video: yt("l3aTY0hFZ2Y"),
      site: SITE + "/autopropelido/scooter-eletrica-giga-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "50 a 60 km", "lítio fosfato 60 V 24 Ah, removível", "160 kg", IP67_GARANTIA),
    },
    "Scooter Elétrica X11 3000W": {
      foto: "",
      video: yt("YYBwSQX5bzs"),
      site: SITE + "/scooters/scooter-eletrica-x11-3000w-moto-chefe",
      ficha: ficha("3.000 W", "75 km/h", "até 50 km", "lítio 60 V 25 Ah", "180 kg"),
    },
    "Scooter Elétrica MC20 Sport 3000W": {
      foto: "",
      video: yt("SSPiPb0i61A"),
      site: SITE + "/scooters/scooter-eletrica-mc20-sport-3000w-moto-chefe",
      ficha: ficha("3.000 W", "60 km/h", "até 50 km", "lítio 60 V 25 Ah", "200 kg"),
    },

    // ---- Triciclos ----
    "Triciclo Elétrico JOY TRI 600W": {
      foto: "fotos/joy-tri.jpg",
      video: yt("sVIGMd90mVM"),
      site: SITE + "/triciclos/triciclo-eletrico-joy-tri-moto-chefe",
      ficha: ficha("600 W", "32 km/h", "40 a 50 km", "lítio 60 V 20 Ah, removível", "170 kg"),
    },
    "Triciclo Elétrico MIA TRI 800W": {
      foto: "fotos/mia-tri.jpg",
      video: yt("9N_b8uiREvg"),
      site: SITE + "/autopropelido/moto-eletrica-mia-tri-800w-sem-cnh-moto-chefe",
      ficha: ficha("800 W", "32 km/h", "até 55 km", "lítio 60 V 20 Ah", "180 kg"),
    },
    "Triciclo Elétrico BIG TRI 1000W (3 lugares)": {
      foto: "fotos/big-tri.jpg",
      video: yt("v7XFe_9Goa8"),
      site: SITE + "/triciclos/triciclo-eletrico-tri-3-lugares-1000w-sem-cnh-moto-chefe",
      ficha: ficha("1.000 W", "32 km/h", "até 55 km", "lítio 60 V 20 Ah", "180 kg"),
    },
    "Triciclo Elétrico X15 3000W": {
      foto: "",
      video: yt("tXwDqDzWIXA"),
      site: SITE + "/triciclos/triciclo-eletrico-x15-3000w-moto-chefe",
      ficha: ficha("3.000 W", "75 km/h", "40 a 45 km", "lítio 60 V 25 Ah, removível", "180 kg"),
    },
    "Triciclo Elétrico VED 1000W (Ventane)": {
      foto: "",
      video: yt("aW7gi5EB6lE"),
      site: SITE + "/triciclos/triciclo-eletrico-ved-1000w-ventane-motors",
      ficha: ficha("1.000 W", "32 km/h", "35 a 40 km", "lítio 60 V 20 Ah", "160 kg"),
    },
  };
})();
