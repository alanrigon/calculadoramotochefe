/**
 * TABELA DE PREÇOS — Moto Chefe Maringá
 * =====================================================================
 * Atualizada com a tabela interna em 04/12/2026.
 *
 *   avista   = preço à vista (é o valor usado no orçamento)
 *   p12      = valor TOTAL em 12x (usado de 1x até 12x)
 *   p18      = valor TOTAL em 18x (usado de 13x até 18x)
 *   p21      = valor TOTAL em 21x (usado de 19x até 21x)
 *   gerencia = preço à vista com desconto gerência
 *
 * Produtos sem p12/p18/p21 (acessórios, etc.) usam as taxas da aba "Taxas".
 * Produtos com avista: 0 estão sem preço e precisam ser preenchidos.
 * Para cadastrar um produto novo, copie uma linha e altere os valores.
 */
window.PRODUTOS_SITE_ATUALIZADO_EM = "2026-12-04";

window.PRODUTOS_SITE = [
  // Patinetes
  { nome: "Patinete Elétrico P8 350W", categoria: "Patinetes", avista: 2990, p12: 3190, p18: 3349, p21: 3490, gerencia: 2800 },
  { nome: "Patinete Elétrico P10 500W c/ Banco", categoria: "Patinetes", avista: 4390, p12: 4590, p18: 4820, p21: 4990, gerencia: 3990 },

  // Bicicletas
  { nome: "Bicicleta Elétrica PITICA 600W", categoria: "Bicicletas", avista: 4990, p12: 5490, p18: 5690, p21: 5990, gerencia: 4750 },
  { nome: "Bicicleta Elétrica JOY LÍTIO", categoria: "Bicicletas", avista: 6260, p12: 6590, p18: 6920, p21: 7200, gerencia: 5990 },
  { nome: "Bicicleta Elétrica JOY SUPER 800W", categoria: "Bicicletas", avista: 6590, p12: 6990, p18: 7390, p21: 7890, gerencia: 6300 },
  { nome: "Bicicleta Elétrica BOB 1000W", categoria: "Bicicletas", avista: 7590, p12: 7990, p18: 8390, p21: 8690, gerencia: 7300 },
  { nome: "Bicicleta Elétrica JOYZINHA 600W", categoria: "Bicicletas", avista: 0 },
  { nome: "Bicicleta Elétrica STYLE 750W", categoria: "Bicicletas", avista: 0 },

  // Motos
  { nome: "Moto Elétrica SOMA 1000W", categoria: "Motos", avista: 8540, p12: 8990, p18: 9440, p21: 9790, gerencia: 8300 },
  { nome: "Moto Elétrica RET 1000W", categoria: "Motos", avista: 8990, p12: 9490, p18: 9860, p21: 10249, gerencia: 8800 },
  { nome: "Moto Elétrica JET 1000W", categoria: "Motos", avista: 10490, p12: 10990, p18: 11500, p21: 11890, gerencia: 10000 },
  { nome: "Moto Elétrica JET MAX 1000W", categoria: "Motos", avista: 12340, p12: 12990, p18: 13639, p21: 13990, gerencia: 12000 },
  { nome: "Moto Elétrica R10 1000W - Ronaldinho", categoria: "Motos", avista: 12290, p12: 12990, p18: 13490, p21: 13990, gerencia: 12000 },
  { nome: "Moto Elétrica ROMA 3000W (Ventane)", categoria: "Motos", avista: 14990, p12: 15600, p18: 16789, p21: 16850, gerencia: 14500 },

  // Scooters
  { nome: "Scooter Elétrica MIA 1000W", categoria: "Scooters", avista: 7990, p12: 8890, p18: 9230, p21: 9600, gerencia: 7900 },
  { nome: "Scooter Elétrica X12 1000W", categoria: "Scooters", avista: 10490, p12: 10990, p18: 11540, p21: 11890, gerencia: 9990 },
  { nome: "Scooter Elétrica SOFIA 1000W", categoria: "Scooters", avista: 10440, p12: 10990, p18: 11540, p21: 11890, gerencia: 10300 },
  { nome: "Scooter Elétrica GIGA 1000W", categoria: "Scooters", avista: 10490, p12: 10990, p18: 11490, p21: 11890, gerencia: 10200 },
  { nome: "Scooter Elétrica X11 3000W", categoria: "Scooters", avista: 11790, p12: 12490, p18: 12999, p21: 13490, gerencia: 11490 },
  { nome: "Scooter Elétrica MC20 Sport 3000W", categoria: "Scooters", avista: 12390, p12: 12990, p18: 13640, p21: 13990, gerencia: 11990 },

  // Triciclos
  { nome: "Triciclo Elétrico JOY TRI 600W", categoria: "Triciclos", avista: 9994, p12: 10590, p18: 11119, p21: 11490, gerencia: 9790 },
  { nome: "Triciclo Elétrico MIA TRI 800W", categoria: "Triciclos", avista: 11990, p12: 12490, p18: 13114, p21: 13490, gerencia: 11590 },
  { nome: "Triciclo Elétrico BIG TRI 1000W (3 lugares)", categoria: "Triciclos", avista: 12340, p12: 12990, p18: 13639, p21: 13990, gerencia: 12100 },
  { nome: "Triciclo Elétrico X15 3000W", categoria: "Triciclos", avista: 14490, p12: 14990, p18: 15739, p21: 16190, gerencia: 14100 },
  { nome: "Triciclo Elétrico VED 1000W (Ventane)", categoria: "Triciclos", avista: 0 },

  // Acessórios (preços do site; a prazo calculado pelas taxas)
  { nome: "Par de Retrovisores Redondos Universal (M8)", categoria: "Acessórios", avista: 55.44 },
  { nome: "Capacete Coquinho", categoria: "Acessórios", avista: 199.89 },
  { nome: "Baú Bagageiro 29 Litros", categoria: "Acessórios", avista: 311.0 },
  { nome: "Baú Bagageiro 34 Litros", categoria: "Acessórios", avista: 333.22 },
  { nome: "Suporte de Bagageiro X12", categoria: "Acessórios", avista: 359.0 },
  { nome: "Baú Bagageiro 41 Litros", categoria: "Acessórios", avista: 366.56 },
  { nome: "Cesta Dianteira para Scooter (Aço Carbono)", categoria: "Acessórios", avista: 533.22 },
  { nome: "Bolsa Frontal Impermeável 2L", categoria: "Acessórios", avista: 0 },
  { nome: "Baú Pro Tork Smart Box 28 Litros", categoria: "Acessórios", avista: 0 },
  { nome: "Baú Pro Tork Smart Box 4 - 35 Litros", categoria: "Acessórios", avista: 0 },
  { nome: "Cadeirinha Infantil (até 25kg)", categoria: "Acessórios", avista: 0 },
];
