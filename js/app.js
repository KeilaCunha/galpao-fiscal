const KEY = "galpao-fiscal-v1";
const DOCAS = ["Doca 1", "Doca 2", "Doca 3", "Salão"];

const VIEWS = {
  principal: "Principal",
  vendas: "Vendas",
  faturamento: "Faturamento",
  financeiro: "Financeiro",
  clientes: "Clientes",
  pedidos: "Pedidos",
  fornecedores: "Fornecedor",
  produtos: "Produtos",
  compras: "Compras",
  recebimento: "Recebimento",
  estoque: "Estoques",
  movimentacao: "Movimentação",
  frotas: "Frotas",
  agenda: "Agenda",
  relatorios: "Relatórios",
  fiscais: "Arquivos fiscais",
  configuracoes: "Configurações",
  ferramentas: "Ferramentas",
  ajuda: "Ajuda"
};

const MENU = [
  ["cadastros", "Cadastros", [["clientes", "Clientes"], ["fornecedores", "Fornecedores"], ["produtos", "Produtos"]]],
  ["compras", "Compras", [["compras", "Notas de entrada"], ["recebimento", "Recebimento no galpão"]]],
  ["vendas", "Vendas", [["pedidos", "Pedidos"], ["vendas", "Vendas do dia"], ["faturamento", "Faturamento"]]],
  ["estoque", "Estoque", [["estoque", "Posição de estoque"]]],
  ["movimentacao", "Movimentação", [["movimentacao", "Movimentação do galpão"]]],
  ["financeiro", "Financeiro", [["financeiro", "Movimentação financeira"]]],
  ["frota", "Frota", [["frotas", "Veículos"]]],
  ["relatorios", "Relatórios", [["relatorios", "Relatórios do galpão"]]],
  ["fiscais", "Arquivos Fiscais", [["fiscais", "Notas fiscais"]]],
  ["config", "Configurações", [["configuracoes", "Empresa e série"]]],
  ["ferramentas", "Ferramentas", [["ferramentas", "Backup e restauração"], ["agenda", "Agenda"]]],
  ["ajuda", "Ajuda", [["ajuda", "Como usar esta tela"]]]
];

const TOOLS = [
  ["clientes", "Clientes", "clientes"],
  ["fornecedores", "Fornecedor", "fornecedor"],
  ["produtos", "Produtos", "produtos"],
  ["compras", "Compras", "compras"],
  ["recebimento", "Recebimento", "truck"],
  ["pedidos", "Pedidos", "pedidos"],
  ["estoque", "Estoques", "estoque"],
  ["movimentacao", "Movimentação", "mov"],
  ["financeiro", "Financeiro", "fin"],
  ["frotas", "Frotas", "frota"],
  ["agenda", "Agenda", "agenda"]
];

const state = {
  view: "principal",
  tabs: ["principal", "vendas", "faturamento", "financeiro", "clientes", "pedidos"].map(function (id) {
    return { id: id, label: VIEWS[id] };
  }),
  q: "",
  sel: null,
  menu: null,
  locked: false,
  flash: "",
  finFiltro: "todas",
  fisFiltro: "todas",
  yes: null,
  fin: {
    tipo: "receber", periodo: "emissao", de: "", ate: "", rota: "", rede: "",
    pessoaId: "", codigo: "", juros: false, descPedido: "0,00", descBoleto: "0,00",
    prazo: "", aba: "abertos", marks: {}, dataPag: "", forma: "dinheiro"
  }
};

let data;
let usandoServidor = false;
let filaGravacao = Promise.resolve();

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function uid() { return "id" + Date.now().toString(36) + Math.floor(Math.random() * 1000); }
function today() {
  const d = new Date();
  const z = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
}
function dataBR(iso) {
  if (!iso) return "—";
  const p = iso.split("-");
  return p[2] + "/" + p[1] + "/" + p[0];
}
function hojeLongo() {
  const t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function brl(n) {
  return Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function qtdFmt(n, un) {
  const v = Number(n || 0).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  return un ? v + " " + un : v;
}
function num(v) {
  const n = Number(String(v == null ? "" : v).trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}
function round3(n) { return Math.round(n * 1000) / 1000; }
function addDays(iso, days) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  const z = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
}
function TODAY() { return today(); }

function baseUtil(obj) {
  return !!(obj && Array.isArray(obj.notas) && Array.isArray(obj.produtos));
}
function lerNavegador() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return baseUtil(obj) ? obj : null;
  } catch (e) { return null; }
}
function save() {
  if (usandoServidor) {
    const corpo = JSON.stringify(data);
    filaGravacao = filaGravacao.then(function () {
      return fetch("/api/base", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: corpo
      }).then(function (r) {
        if (!r.ok) throw new Error("gravacao");
      });
    }).catch(function () {
      state.flash = "Não consegui gravar a base neste computador.";
      renderShell();
    });
    return;
  }
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* navegador pode bloquear */ }
}
function completarDemo() {
  ["clientes", "fornecedores"].forEach(function (tipo) {
    window.SEED[tipo].forEach(function (s) {
      const p = data[tipo].find(function (x) { return x.id === s.id; });
      if (!p) return;
      ["codigo", "rota", "rede", "prazo"].forEach(function (k) {
        if (p[k] == null || p[k] === "") p[k] = s[k];
      });
    });
  });
  window.SEED.financeiro.forEach(function (s) {
    const f = data.financeiro.find(function (x) { return x.id === s.id; });
    if (!f) { data.financeiro.push(clone(s)); return; }
    if (s.status === "pago") {
      if (!f.forma) f.forma = s.forma || "";
      if (!f.dataPagamento) f.dataPagamento = s.dataPagamento || "";
      if (f.valorPago == null) f.valorPago = s.valorPago;
      if (f.desconto == null) f.desconto = s.desconto || 0;
      if (f.juros == null) f.juros = s.juros || 0;
    }
  });
}

function pessoa(id) {
  return data.clientes.find(function (x) { return x.id === id; })
    || data.fornecedores.find(function (x) { return x.id === id; });
}
function nomePessoa(id) {
  const p = pessoa(id);
  return p ? p.nome : "—";
}
function produto(id) { return data.produtos.find(function (x) { return x.id === id; }); }
function nomeProd(id) {
  const p = produto(id);
  return p ? p.nome : "—";
}
function unProd(id) {
  const p = produto(id);
  return p ? p.un : "";
}
function totalItens(itens) {
  return (itens || []).reduce(function (s, it) { return s + Number(it.qtd) * Number(it.valor); }, 0);
}
function totalNf(nf) { return totalItens(nf.itens); }
function chaveDe(nf) {
  const num = String(nf.numero).padStart(9, "0");
  const serie = String(nf.serie || "1").padStart(3, "0");
  let s = "3326121234567800019555" + serie + num + "1" + String(nf.numero).padStart(8, "0").slice(0, 8);
  s = s.slice(0, 43);
  const dv = s.split("").reduce(function (a, c) { return a + Number(c); }, 0) % 10;
  return s + String(dv);
}
function chaveFmt(c) { return c.replace(/(\d{4})(?=\d)/g, "$1 ").trim(); }
function sitFin(f) {
  if (f.status === "pago" || f.status === "cancelado") return f.status;
  if (f.vencimento < TODAY()) return "atrasado";
  return "aberto";
}
function pill(status) {
  const map = {
    conferida: ["ok", "Conferida"],
    a_conferir: ["wait", "A conferir"],
    divergente: ["bad", "Divergente"],
    faturada: ["ok", "Faturada"],
    rascunho: ["muted", "Rascunho"],
    cancelada: ["bad", "Cancelada"],
    aberto: ["wait", "Aberto"],
    separado: ["info", "Separado"],
    faturado: ["ok", "Faturado"],
    pagar: ["wait", "A pagar"],
    receber: ["info", "A receber"],
    pago: ["ok", "Pago"],
    atrasado: ["bad", "Atrasado"],
    cancelado: ["muted", "Cancelado"],
    em_rota: ["info", "Em rota"],
    disponivel: ["ok", "Disponível"],
    manutencao: ["wait", "Manutenção"],
    entrada: ["info", "Entrada"],
    saida: ["wait", "Saída"]
  };
  const item = map[status] || ["muted", status];
  return '<span class="pill pill-' + item[0] + '">' + esc(item[1]) + "</span>";
}
function filtra(lista, campos) {
  const q = state.q.trim().toLowerCase();
  if (!q) return lista;
  return lista.filter(function (item) {
    return campos.some(function (c) {
      const v = typeof c === "function" ? c(item) : item[c];
      return String(v == null ? "" : v).toLowerCase().indexOf(q) !== -1;
    });
  });
}
function proximoNumero(tipo) {
  const nums = data.notas.filter(function (n) { return n.tipo === tipo; }).map(function (n) { return Number(n.numero) || 0; });
  return Math.max(0, ...nums) + 1;
}
function abaixoMinimo() {
  return data.produtos.filter(function (p) { return p.saldo < p.minimo; });
}
function valorEstoque() {
  return data.produtos.reduce(function (s, p) { return s + p.saldo * p.custo; }, 0);
}

function aplicarMovimento(nf, sinal, origem) {
  nf.itens.forEach(function (it) {
    const p = produto(it.produtoId);
    if (p) p.saldo = round3(p.saldo + sinal * Number(it.qtd));
    data.movs.unshift({
      id: uid(),
      data: TODAY(),
      tipo: sinal > 0 ? "entrada" : "saida",
      produtoId: it.produtoId,
      qtd: Number(it.qtd),
      doc: "NF " + nf.numero,
      origem: origem
    });
  });
  nf.estoqueAplicado = true;
}
function estornar(nf) {
  if (!nf.estoqueAplicado) return;
  aplicarMovimento(nf, nf.tipo === "entrada" ? -1 : 1, "estorno");
  nf.estoqueAplicado = false;
}
function tituloFinanceiro(nf) {
  if (data.financeiro.some(function (f) { return f.nfId === nf.id && f.status !== "cancelado"; })) return;
  data.financeiro.unshift({
    id: uid(),
    tipo: nf.tipo === "entrada" ? "pagar" : "receber",
    pessoaId: nf.pessoaId,
    nfId: nf.id,
    vencimento: addDays(nf.data || TODAY(), 7),
    valor: Math.round(totalNf(nf) * 100) / 100,
    status: "aberto",
    hist: (nf.tipo === "entrada" ? "NF entrada " : "NF saída ") + nf.numero,
    parcela: "1/1",
    juros: 0,
    desconto: 0,
    valorPago: 0,
    forma: "",
    dataPagamento: ""
  });
}
function conferir(id) {
  const nf = data.notas.find(function (n) { return n.id === id; });
  if (!nf || nf.tipo !== "entrada" || nf.estoqueAplicado || nf.status === "cancelada") return;
  aplicarMovimento(nf, 1, "conferência");
  nf.status = "conferida";
  nf.conferente = data.config.usuario;
  tituloFinanceiro(nf);
  save();
}
function faturarNota(nf) {
  if (!nf || nf.tipo !== "saida" || nf.estoqueAplicado || nf.status === "cancelada") return;
  aplicarMovimento(nf, -1, "faturamento");
  nf.status = "faturada";
  nf.conferente = data.config.usuario;
  tituloFinanceiro(nf);
  save();
}
function faturarPedido(ped) {
  if (!ped || ped.status === "faturado") return;
  const nf = {
    id: uid(),
    tipo: "saida",
    numero: proximoNumero("saida"),
    serie: String(data.config.serie || "1"),
    pessoaId: ped.clienteId,
    cfop: "5102",
    data: TODAY(),
    status: "faturada",
    estoqueAplicado: false,
    doca: "",
    conferente: data.config.usuario,
    obs: "",
    pedidoId: ped.id,
    itens: ped.itens.map(function (it) { return { produtoId: it.produtoId, qtd: it.qtd, valor: it.valor }; })
  };
  const curto = nf.itens.filter(function (it) {
    const p = produto(it.produtoId);
    return p && p.saldo < it.qtd;
  });
  if (curto.length) nf.obs = "Faturada com estoque abaixo do pedido.";
  data.notas.unshift(nf);
  faturarNota(nf);
  ped.status = "faturado";
  ped.nfId = nf.id;
  save();
  return nf;
}
function cancelarNota(id) {
  const nf = data.notas.find(function (n) { return n.id === id; });
  if (!nf || nf.status === "cancelada") return;
  estornar(nf);
  nf.status = "cancelada";
  data.financeiro.forEach(function (f) {
    if (f.nfId === nf.id && f.status !== "pago") f.status = "cancelado";
  });
  save();
}

function icon(name) {
  const paths = {
    clientes: '<circle cx="8" cy="8" r="2.2"/><path d="M3.5 16.5v-1.2a3.2 3.2 0 0 1 3.2-3.2h2.6a3.2 3.2 0 0 1 3.2 3.2v1.2"/><circle cx="16" cy="8.5" r="1.8"/><path d="M14 16.5v-1a2.6 2.6 0 0 1 2.6-2.6H18"/>',
    fornecedor: '<path d="M4 20V8l6-3 6 3v12"/><path d="M4 20h16"/><path d="M9 20v-4h2v4M8 10h1.5M12 10h1.5M8 13h1.5M12 13h1.5"/>',
    produtos: '<path d="M4 8l8-3 8 3-8 3-8-3z"/><path d="M4 8v8l8 3 8-3V8"/><path d="M12 11v8"/>',
    compras: '<rect x="6" y="3.5" width="12" height="17" rx="1.2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    truck: '<path d="M3 15V7h10v8"/><path d="M13 10h4l3 3v2h-7"/><circle cx="7" cy="16.5" r="1.4"/><circle cx="17" cy="16.5" r="1.4"/>',
    pedidos: '<path d="M8 6h11M8 12h11M8 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    estoque: '<path d="M4 5h16v4H4zM4 11h16v4H4zM4 17h16v3H4z"/>',
    mov: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>',
    fin: '<ellipse cx="12" cy="7" rx="6" ry="2.4"/><path d="M6 7v4c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V7"/><path d="M6 11v4c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4v-4"/>',
    frota: '<rect x="3" y="8" width="11" height="7"/><path d="M14 10h4l3 3v2h-7"/><circle cx="7" cy="16.5" r="1.3"/><circle cx="17" cy="16.5" r="1.3"/>',
    agenda: '<rect x="4" y="5" width="16" height="15" rx="1.2"/><path d="M4 9h16M8 3.5v3M16 3.5v3"/>',
    sair: '<circle cx="12" cy="12" r="8"/><path d="M9 9l6 6M15 9l-6 6"/>'
  };
  return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || "") + "</svg>";
}

function tabela(cols, rows, kind) {
  const head = cols.map(function (c) {
    return '<th class="' + (c.num ? "num" : "") + '">' + esc(c.label) + "</th>";
  }).join("");
  const body = rows.map(function (r) {
    const tds = cols.map(function (c) {
      const inner = c.html ? c.html(r) : esc(c.val(r));
      return '<td class="' + (c.num ? "num" : "") + '">' + inner + "</td>";
    }).join("");
    const on = state.sel && state.sel.kind === kind && state.sel.id === r.id ? "is-sel" : "";
    return '<tr class="' + on + '" data-act="select" data-kind="' + kind + '" data-id="' + esc(r.id) + '">' + tds + "</tr>";
  }).join("");
  const vazio = '<tr><td class="empty" colspan="' + cols.length + '">Nada encontrado com esse filtro.</td></tr>';
  return '<div class="gridwrap"><table class="grid"><thead><tr>' + head + "</tr></thead><tbody>" + (body || vazio) + "</tbody></table></div>";
}

function cabeca(titulo, sub, acoes) {
  return '<div class="modhead"><div><h1>' + esc(titulo) + "</h1><p>" + esc(sub) + '</p></div><div class="modactions">' + (acoes || "") + "</div></div>"
    + (state.flash ? '<div class="flash">' + esc(state.flash) + "</div>" : "");
}
function busca(placeholder) {
  return '<div class="searchrow"><input id="q" type="search" placeholder="' + esc(placeholder) + '" value="' + esc(state.q) + '"></div>';
}
function layout(main) {
  return '<div class="work"><div class="work-main">' + main + "</div>" + painel() + "</div>";
}

function colsNota() {
  return [
    { label: "Emissão", val: function (n) { return dataBR(n.data); } },
    { label: "Número", num: true, val: function (n) { return n.numero; } },
    { label: "Tipo", html: function (n) { return pill(n.tipo); } },
    { label: "Participante", val: function (n) { return nomePessoa(n.pessoaId); } },
    { label: "CFOP", val: function (n) { return n.cfop; } },
    { label: "Valor", num: true, val: function (n) { return brl(totalNf(n)); } },
    { label: "Situação", html: function (n) { return pill(n.status); } }
  ];
}

function viewPrincipal() {
  const fila = data.notas.filter(function (n) {
    return n.tipo === "entrada" && (n.status === "a_conferir" || n.status === "divergente");
  });
  const saidasHoje = data.notas.filter(function (n) { return n.tipo === "saida" && n.status === "faturada" && n.data === TODAY(); });
  const receber = data.financeiro.filter(function (f) { return f.tipo === "receber" && sitFin(f) !== "pago" && sitFin(f) !== "cancelado"; });
  const somaReceber = receber.reduce(function (s, f) { return s + Number(f.valor); }, 0);
  const somaSaida = saidasHoje.reduce(function (s, n) { return s + totalNf(n); }, 0);
  const baixos = abaixoMinimo();
  const stats = [
    [String(fila.length), "Na fila da doca"],
    [brl(somaSaida), "Faturado hoje"],
    [brl(somaReceber), "A receber em aberto"],
    [String(baixos.length), "Abaixo do mínimo"]
  ].map(function (s) {
    return '<div class="stat"><b>' + esc(s[0]) + "</b><span>" + esc(s[1]) + "</span></div>";
  }).join("");

  const docas = DOCAS.map(function (doca) {
    const notas = fila.filter(function (n) { return (n.doca || "Salão") === doca; });
    const cards = notas.length ? notas.map(function (n) {
      const itens = n.itens.map(function (it) { return nomeProd(it.produtoId) + " · " + qtdFmt(it.qtd, unProd(it.produtoId)); }).join("<br>");
      return '<article class="doca-card"><strong>NF ' + esc(n.numero) + "</strong><p>" + esc(nomePessoa(n.pessoaId)) + "</p><p>" + itens + "</p><p>" + pill(n.status) + " · " + esc(brl(totalNf(n))) + '</p><button class="btn btn-primary" type="button" data-act="conferir" data-id="' + esc(n.id) + '">Conferir</button></article>';
    }).join("") : '<p class="muted">Livre</p>';
    return '<section class="doca-col"><h2>' + esc(doca) + "</h2>" + cards + "</section>";
  }).join("");

  const recentes = data.notas.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 8);
  const agenda = data.agenda.map(function (a) {
    return '<label class="agenda-row' + (a.feito ? " feito" : "") + '" data-act="agenda" data-id="' + esc(a.id) + '"><input type="checkbox"' + (a.feito ? " checked" : "") + '><span class="hora">' + esc(a.hora) + "</span><span><b>" + esc(a.titulo) + "</b><br><span class=\"muted\">" + esc(a.local) + "</span></span></label>";
  }).join("");
  const alertas = baixos.length ? "<ul>" + baixos.map(function (p) {
    return "<li><b>" + esc(p.nome) + "</b> — " + esc(qtdFmt(p.saldo, p.un)) + " (mínimo " + esc(qtdFmt(p.minimo, p.un)) + ")</li>";
  }).join("") + "</ul>" : "<p>Nenhum item abaixo do mínimo.</p>";

  const main = cabeca("Painel do galpão", hojeLongo() + " · " + data.config.fantasia, '<button class="btn btn-primary" type="button" data-act="nova-nota" data-tipo="entrada">Lançar NF de entrada</button><button class="btn" type="button" data-act="open" data-view="recebimento">Ir para a fila</button>')
    + '<div class="stats">' + stats + "</div>"
    + '<div class="docas">' + docas + "</div>"
    + '<div class="split"><section class="panel"><h2>Últimas notas</h2>' + tabela(colsNota(), recentes, "nf") + '</section><section class="panel"><h2>Agenda de hoje</h2>' + agenda + "<h2 style=\"margin-top:14px\">Estoque curto</h2>" + alertas + "<p class=\"muted\">Valor em custo no galpão: " + esc(brl(valorEstoque())) + "</p></section></div>";
  return layout(main);
}

function viewNotas(titulo, sub, lista, acoes) {
  const rows = filtra(lista, [function (n) { return nomePessoa(n.pessoaId); }, "numero", "cfop", "status", "obs", "doca"]);
  return layout(cabeca(titulo, sub, acoes) + busca("Buscar por participante, número ou doca") + tabela(colsNota(), rows, "nf"));
}

function viewPessoas(tipo) {
  const lista = tipo === "clientes" ? data.clientes : data.fornecedores;
  const titulo = tipo === "clientes" ? "Clientes" : "Fornecedores";
  const rows = filtra(lista, ["nome", "cidade", "fone", "documento", "codigo", "rota"]);
  const cols = [
    { label: "Código", val: function (p) { return p.codigo || ""; } },
    { label: "Nome", val: function (p) { return p.nome; } },
    { label: "Rota", val: function (p) { return p.rota || ""; } },
    { label: "Cidade", val: function (p) { return p.cidade; } },
    { label: "Telefone", val: function (p) { return p.fone; } },
    { label: "Documento", val: function (p) { return p.documento; } },
    { label: "Notas", num: true, val: function (p) { return data.notas.filter(function (n) { return n.pessoaId === p.id; }).length; } }
  ];
  const acao = '<button class="btn btn-primary" type="button" data-act="nova-pessoa" data-tipo="' + tipo + '">Novo</button>';
  const sub = tipo === "clientes" ? "Quem recebe a nota de saída e o pedido." : "Quem emite a nota de entrada que chega na doca.";
  return layout(cabeca(titulo, sub, acao) + busca("Buscar por nome, código ou cidade") + tabela(cols, rows, tipo === "clientes" ? "cliente" : "fornecedor"));
}

function viewProdutos() {
  const estoque = state.view === "estoque";
  const rows = filtra(data.produtos, ["nome", "ncm", "local", "un"]);
  const cols = [
    { label: "Produto", val: function (p) { return p.nome; } },
    { label: "Un", val: function (p) { return p.un; } },
    { label: "NCM", val: function (p) { return p.ncm; } },
    { label: "Local", val: function (p) { return p.local; } },
    { label: "Saldo", num: true, html: function (p) {
      const t = qtdFmt(p.saldo, p.un);
      return p.saldo < p.minimo ? '<span class="low">' + esc(t) + "</span>" : esc(t);
    } },
    { label: "Mínimo", num: true, val: function (p) { return qtdFmt(p.minimo, p.un); } },
    { label: "Custo", num: true, val: function (p) { return brl(p.custo); } },
    { label: "Venda", num: true, val: function (p) { return brl(p.venda); } },
    { label: "Em custo", num: true, val: function (p) { return brl(p.saldo * p.custo); } }
  ];
  const titulo = estoque ? "Estoques" : "Produtos";
  const sub = estoque
    ? "Saldos já incluem as notas conferidas e faturadas da demonstração."
    : "Cadastro usado na nota, na doca e no pedido.";
  return layout(cabeca(titulo, sub, '<button class="btn btn-primary" type="button" data-act="novo-produto">Novo produto</button><button class="btn" type="button" data-act="ajuste">Ajuste de estoque</button>')
    + busca("Buscar produto, NCM ou local") + tabela(cols, rows, "produto"));
}

function viewPedidos() {
  const rows = filtra(data.pedidos, [function (p) { return nomePessoa(p.clienteId); }, "numero", "status"]);
  const cols = [
    { label: "Pedido", num: true, val: function (p) { return p.numero; } },
    { label: "Data", val: function (p) { return dataBR(p.data); } },
    { label: "Cliente", val: function (p) { return nomePessoa(p.clienteId); } },
    { label: "Itens", num: true, val: function (p) { return p.itens.length; } },
    { label: "Valor", num: true, val: function (p) { return brl(totalItens(p.itens)); } },
    { label: "Situação", html: function (p) { return pill(p.status); } }
  ];
  return layout(cabeca("Pedidos", "Separação no galpão antes de virar nota de saída.", '<button class="btn btn-primary" type="button" data-act="novo-pedido">Novo pedido</button>')
    + busca("Buscar cliente ou número") + tabela(cols, rows, "pedido"));
}

function viewVendas() {
  const saidas = data.notas.filter(function (n) { return n.tipo === "saida" && n.status === "faturada"; });
  const hoje = saidas.filter(function (n) { return n.data === TODAY(); });
  const soma = hoje.reduce(function (s, n) { return s + totalNf(n); }, 0);
  const abertos = data.pedidos.filter(function (p) { return p.status !== "faturado"; });
  return layout(cabeca("Vendas do dia", hojeLongo() + " · faturado hoje " + brl(soma), '<button class="btn" type="button" data-act="open" data-view="faturamento">Abrir faturamento</button>')
    + '<div class="split"><section class="panel"><h2>Notas de saída faturadas</h2>' + tabela(colsNota(), filtra(saidas, [function (n) { return nomePessoa(n.pessoaId); }, "numero"]), "nf")
    + '</section><section class="panel"><h2>Pedidos ainda sem nota</h2>' + tabela([
      { label: "Pedido", num: true, val: function (p) { return p.numero; } },
      { label: "Cliente", val: function (p) { return nomePessoa(p.clienteId); } },
      { label: "Valor", num: true, val: function (p) { return brl(totalItens(p.itens)); } },
      { label: "Situação", html: function (p) { return pill(p.status); } }
    ], abertos, "pedido") + "</section></div>");
}

function viewFaturamento() {
  const fila = data.pedidos.filter(function (p) { return p.status === "separado" || p.status === "aberto"; });
  const rascunhos = data.notas.filter(function (n) { return n.tipo === "saida" && n.status === "rascunho"; });
  return layout(cabeca("Faturamento", "Pedido separado vira nota de saída e baixa o estoque.", '<button class="btn btn-primary" type="button" data-act="nova-nota" data-tipo="saida">Nova NF de saída</button>')
    + '<div class="split"><section class="panel"><h2>Pedidos para faturar</h2>' + tabela([
      { label: "Pedido", num: true, val: function (p) { return p.numero; } },
      { label: "Cliente", val: function (p) { return nomePessoa(p.clienteId); } },
      { label: "Valor", num: true, val: function (p) { return brl(totalItens(p.itens)); } },
      { label: "Situação", html: function (p) { return pill(p.status); } }
    ], fila, "pedido") + '</section><section class="panel"><h2>Saídas em rascunho</h2>' + tabela(colsNota(), rascunhos, "nf") + "</section></div>");
}

function cents(n) { return Math.round(Number(n || 0) * 100) / 100; }
function pessoasTipo() {
  return state.fin.tipo === "receber" ? data.clientes : data.fornecedores;
}
function distintos(lista, campo) {
  const seen = {};
  const out = [];
  lista.forEach(function (p) {
    const v = p[campo];
    if (v && !seen[v]) { seen[v] = true; out.push(String(v)); }
  });
  return out.sort();
}
function pessoasVisiveis() {
  return pessoasTipo().filter(function (p) {
    if (state.fin.rota && (p.rota || "") !== state.fin.rota) return false;
    if (state.fin.rede && (p.rede || "") !== state.fin.rede) return false;
    return true;
  });
}
function diasAtraso(iso) {
  if (!iso) return 0;
  const a = new Date(iso + "T12:00:00").getTime();
  const b = new Date(TODAY() + "T12:00:00").getTime();
  return Math.floor((b - a) / 86400000);
}
function jurosTitulo(f) {
  if (!state.fin.juros || f.status === "pago" || f.status === "cancelado") return 0;
  const d = diasAtraso(f.vencimento);
  if (d <= 0) return 0;
  return cents(Number(f.valor) * 0.001 * d);
}
function jurosGrid(f) {
  if (f.status === "pago" || f.status === "cancelado") return Number(f.juros) || 0;
  return jurosTitulo(f);
}
function titulosMarcados() {
  return data.financeiro.filter(function (f) {
    if (!state.fin.marks[f.id]) return false;
    const s = sitFin(f);
    return s === "aberto" || s === "atrasado";
  });
}
function totaisBaixa() {
  let valor = 0;
  let juros = 0;
  titulosMarcados().forEach(function (f) {
    valor += Number(f.valor) || 0;
    juros += jurosTitulo(f);
  });
  const desc = cents((num(state.fin.descPedido) || 0) + (num(state.fin.descBoleto) || 0));
  return { valor: cents(valor), juros: cents(juros), desc: desc, pago: cents(valor + juros - desc), qtd: titulosMarcados().length };
}
function listaTitulos() {
  const f = state.fin;
  const ids = {};
  pessoasVisiveis().forEach(function (p) { ids[p.id] = true; });
  return data.financeiro.filter(function (t) {
    if (t.tipo !== f.tipo || !ids[t.pessoaId]) return false;
    if (f.pessoaId && t.pessoaId !== f.pessoaId) return false;
    const sit = sitFin(t);
    if (f.aba === "abertos" && sit !== "aberto" && sit !== "atrasado") return false;
    if (f.aba === "baixados" && t.status !== "pago") return false;
    const nf = data.notas.find(function (n) { return n.id === t.nfId; });
    const ref = f.periodo === "vencimento" ? t.vencimento : (nf ? nf.data : t.vencimento);
    if (f.de && ref < f.de) return false;
    if (f.ate && ref > f.ate) return false;
    const prazo = Number(f.prazo);
    if (prazo > 0 && t.vencimento > addDays(TODAY(), prazo)) return false;
    return true;
  }).sort(function (a, b) { return String(a.vencimento).localeCompare(String(b.vencimento)); });
}
function naturezaNf(nf) {
  if (!nf) return "";
  if (String(nf.cfop) === "1102") return "Compra para comercialização";
  if (String(nf.cfop) === "5102") return "Venda de mercadoria";
  return nf.cfop ? "CFOP " + nf.cfop : "";
}
function emissoraNf(nf) {
  if (!nf) return "";
  if (nf.tipo === "saida") return data.config.fantasia || data.config.razao;
  return nomePessoa(nf.pessoaId);
}
function readFinForm() {
  if (!document.getElementById("fin-periodo")) return;
  const receber = document.getElementById("fin-tipo-r");
  state.fin.tipo = receber && receber.checked ? "receber" : "pagar";
  state.fin.periodo = document.getElementById("fin-periodo").value === "vencimento" ? "vencimento" : "emissao";
  state.fin.de = document.getElementById("fin-de").value;
  state.fin.ate = document.getElementById("fin-ate").value;
  state.fin.rota = document.getElementById("fin-rota").value;
  state.fin.rede = document.getElementById("fin-rede").value;
  state.fin.juros = document.getElementById("fin-juros").checked;
  state.fin.descPedido = document.getElementById("fin-desc-ped").value;
  state.fin.descBoleto = document.getElementById("fin-desc-bol").value;
  state.fin.prazo = document.getElementById("fin-prazo").value;
  state.fin.codigo = document.getElementById("fin-cod").value;
  state.fin.pessoaId = document.getElementById("fin-nome").value;
  state.fin.dataPag = document.getElementById("fin-data-pag").value;
}
function pintarTotais() {
  const tot = totaisBaixa();
  const a = document.getElementById("fin-tot-valor");
  if (!a) return;
  a.value = brl(tot.valor);
  document.getElementById("fin-tot-desc").value = brl(tot.desc);
  document.getElementById("fin-tot-pago").value = brl(tot.pago);
}
function onFinChange(el) {
  const antes = state.fin.tipo;
  readFinForm();
  if (el.name === "fin-tipo" && state.fin.tipo !== antes) {
    state.fin.pessoaId = "";
    state.fin.codigo = "";
    state.fin.marks = {};
    state.fin.rota = "";
    state.fin.rede = "";
  }
  if (el.id === "fin-nome") {
    const p = pessoa(state.fin.pessoaId);
    state.fin.codigo = p ? String(p.codigo || "") : "";
    state.fin.marks = {};
  }
  if (el.id === "fin-rota" || el.id === "fin-rede") state.fin.marks = {};
  const quiet = el.id === "fin-desc-ped" || el.id === "fin-desc-bol" || el.id === "fin-cod" || el.id === "fin-data-pag";
  if (quiet) { pintarTotais(); return; }
  clearTimeout(state.finPaint);
  state.finPaint = setTimeout(function () { renderWork(); }, 0);
}
function opcao(valor, rotulo, atual) {
  return '<option value="' + esc(valor) + '"' + (String(valor) === String(atual) ? " selected" : "") + ">" + esc(rotulo) + "</option>";
}
function detalheCompraHtml() {
  const f = state.sel && state.sel.kind === "fin"
    ? data.financeiro.find(function (x) { return x.id === state.sel.id; })
    : null;
  if (!f) return '<p class="fin-empty">Selecione um título na grade para ver a compra.</p>';
  const nf = data.notas.find(function (n) { return n.id === f.nfId; });
  if (!nf) {
    return '<p class="fin-empty">Este título não está ligado a uma nota. ' + esc(f.hist) + " · " + esc(nomePessoa(f.pessoaId)) + " · " + esc(brl(f.valor)) + "</p>";
  }
  const linhas = nf.itens.map(function (it) {
    return "<tr><td>" + esc(nomeProd(it.produtoId)) + "</td><td class=\"num\">" + esc(qtdFmt(it.qtd, unProd(it.produtoId))) + "</td><td class=\"num\">" + esc(brl(it.valor)) + "</td><td class=\"num\">" + esc(brl(it.qtd * it.valor)) + "</td></tr>";
  }).join("");
  return '<div class="fin-detalhe"><p><strong>NF ' + esc(nf.numero) + "</strong> · " + esc(nomePessoa(nf.pessoaId)) + " · " + esc(dataBR(nf.data)) + " · " + esc(naturezaNf(nf)) + "</p>"
    + '<table class="grid"><thead><tr><th>Produto</th><th class="num">Qtd</th><th class="num">Valor</th><th class="num">Total</th></tr></thead><tbody>' + linhas + "</tbody></table></div>";
}
function gradeTitulos() {
  const heads = ["Baixa", "Data da compra", "Data fechamento cobrança", "Vencimento", "Nr. documento", "Parcela", "Tp", "Valor", "Valor do juros", "Valor desconto", "Valor pago", "Nos. nota fiscal", "Empresa emissora da NFE", "Natureza da operação"];
  const corpo = listaTitulos().map(function (f) {
    const nf = data.notas.find(function (n) { return n.id === f.nfId; });
    const sit = sitFin(f);
    const marca = (sit === "aberto" || sit === "atrasado")
      ? '<input type="checkbox" data-act="fin-marca" data-id="' + esc(f.id) + '"' + (state.fin.marks[f.id] ? " checked" : "") + ">"
      : "";
    const desc = f.status === "pago" ? Number(f.desconto) || 0 : 0;
    const pago = f.status === "pago" ? (f.valorPago != null ? Number(f.valorPago) : Number(f.valor)) : 0;
    const sel = state.sel && state.sel.kind === "fin" && state.sel.id === f.id ? " is-sel" : "";
    const late = sit === "atrasado" ? " is-late" : "";
    return '<tr class="' + sel + late + '" data-act="select" data-kind="fin" data-id="' + esc(f.id) + '"><td class="fin-check">' + marca + "</td><td>"
      + esc(nf ? dataBR(nf.data) : "—") + "</td><td>" + esc(f.dataPagamento ? dataBR(f.dataPagamento) : "—") + "</td><td>"
      + esc(dataBR(f.vencimento)) + "</td><td>" + esc(nf ? nf.numero : (f.hist || "")) + "</td><td>" + esc(f.parcela || "1/1") + "</td><td>"
      + (f.tipo === "receber" ? "REC" : "PAG") + '</td><td class="num">' + esc(brl(f.valor)) + '</td><td class="num">' + esc(brl(jurosGrid(f)))
      + '</td><td class="num">' + esc(brl(desc)) + '</td><td class="num">' + esc(brl(pago)) + "</td><td>" + esc(nf ? nf.numero : "—")
      + "</td><td>" + esc(emissoraNf(nf)) + "</td><td>" + esc(nf ? naturezaNf(nf) : (f.hist || "")) + "</td></tr>";
  }).join("");
  return '<div class="fin-gridwrap"><table class="grid fin-grid"><thead><tr>' + heads.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("")
    + "</tr></thead><tbody>" + (corpo || '<tr><td class="fin-empty" colspan="14">Nenhum título com esse filtro.</td></tr>') + "</tbody></table></div>";
}
function executarBaixa(forma) {
  readFinForm();
  const tot = totaisBaixa();
  if (!tot.qtd) { state.flash = "Marque ao menos um título na coluna Baixa."; renderWork(); return; }
  if (tot.desc < 0 || tot.pago < 0) { state.flash = "O desconto passou do valor dos títulos."; renderWork(); return; }
  const nomes = { dinheiro: "dinheiro", cheque: "cheque", boleto: "boleto", deposito: "depósito" };
  confirmar("Baixar " + tot.qtd + " título(s) em " + (nomes[forma] || forma) + ", no valor de " + brl(tot.pago) + "?", function () {
    const marc = titulosMarcados();
    let resto = tot.desc;
    const base = tot.valor || 1;
    marc.forEach(function (t, i) {
      const j = jurosTitulo(t);
      let d = i === marc.length - 1 ? resto : cents(tot.desc * (Number(t.valor) / base));
      if (d > resto) d = resto;
      if (d < 0) d = 0;
      resto = cents(resto - d);
      t.status = "pago";
      t.juros = j;
      t.desconto = d;
      t.valorPago = cents(Number(t.valor) + j - d);
      t.forma = forma;
      t.dataPagamento = state.fin.dataPag || TODAY();
      if (!t.parcela) t.parcela = "1/1";
    });
    state.fin.marks = {};
    state.fin.descPedido = "0,00";
    state.fin.descBoleto = "0,00";
    state.fin.aba = "baixados";
    save();
    state.flash = "Baixa registrada em " + (nomes[forma] || forma) + ".";
    renderAll();
  });
}
function papelFinanceiro(titulo, corpo) {
  const html = "<h1>" + esc(titulo) + "</h1><p>" + esc(data.config.razao) + "</p><p>Controle interno deste computador. Não é documento fiscal e não é arquivo do banco.</p>" + corpo;
  document.getElementById("print-root").innerHTML = html;
  openModal('<div class="backdrop"><div class="sheet"><div class="sheet-head"><strong>' + esc(titulo) + '</strong><button type="button" data-act="close-modal">×</button></div><div style="padding:12px">' + html + '</div><div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Fechar</button> <button class="btn btn-primary" type="button" data-act="imprimir">Imprimir</button></span></div></div></div>');
}
function linhasPapel(lista) {
  return "<table><thead><tr><th>Vencimento</th><th>Pessoa</th><th>Documento</th><th>Valor</th><th>Juros</th></tr></thead><tbody>" + lista.map(function (f) {
    const nf = data.notas.find(function (n) { return n.id === f.nfId; });
    return "<tr><td>" + esc(dataBR(f.vencimento)) + "</td><td>" + esc(nomePessoa(f.pessoaId)) + "</td><td>" + esc(nf ? nf.numero : (f.hist || "")) + "</td><td>" + esc(brl(f.valor)) + "</td><td>" + esc(brl(jurosGrid(f))) + "</td></tr>";
  }).join("") + "</tbody></table>";
}
function viewFinanceiro() {
  const f = state.fin;
  if (!f.dataPag) f.dataPag = TODAY();
  if (f.pessoaId && !pessoasVisiveis().some(function (p) { return p.id === f.pessoaId; })) {
    f.pessoaId = "";
    f.codigo = "";
  }
  const tot = totaisBaixa();
  const quem = f.tipo === "pagar" ? "fornecedor" : "cliente";
  const nomes = pessoasVisiveis().map(function (p) {
    return opcao(p.id, (p.codigo ? p.codigo + " · " : "") + p.nome, f.pessoaId);
  }).join("");
  const rotas = distintos(pessoasTipo(), "rota").map(function (r) { return opcao(r, r, f.rota); }).join("");
  const redes = distintos(pessoasTipo(), "rede").map(function (r) { return opcao(r, r, f.rede); }).join("");
  const abas = [["abertos", "Títulos abertos"], ["detalhe", "Detalhe da compra"], ["baixados", "Títulos baixados"], ["titulos", "Títulos"]];
  const miolo = f.aba === "detalhe" ? '<div class="fin-gridwrap">' + detalheCompraHtml() + "</div>" : gradeTitulos();
  return '<div class="fin-screen"><div class="fin-head"><div><strong>Movimentação financeira</strong><span class="muted">A baixa fica neste computador. Não lê retorno de banco e não envia nada à SEFAZ.</span></div>'
    + '<div class="fin-side"><button class="btn" type="button" data-act="fin-relatorio">Relatório</button><button class="btn" type="button" data-act="fin-retorno">Retorno bancário</button><button class="btn fin-fechar" type="button" data-act="open" data-view="principal">Fechar</button></div></div>'
    + '<fieldset class="fin-box"><legend>Dados do cliente / fornecedor</legend><div class="fin-row"><span class="fin-field">Tipo da baixa<span class="fin-radios">'
    + '<label><input type="radio" name="fin-tipo" id="fin-tipo-r" value="receber"' + (f.tipo !== "pagar" ? " checked" : "") + "> Contas a receber</label>"
    + '<label><input type="radio" name="fin-tipo" id="fin-tipo-p" value="pagar"' + (f.tipo === "pagar" ? " checked" : "") + "> Contas a pagar</label>"
    + "</span></span>"
    + '<label class="fin-field">Período por<select id="fin-periodo">' + opcao("emissao", "Emissão", f.periodo) + opcao("vencimento", "Vencimento", f.periodo) + "</select></label>"
    + '<label class="fin-field">De<input id="fin-de" type="date" value="' + esc(f.de) + '"></label>'
    + '<label class="fin-field">Até<input id="fin-ate" type="date" value="' + esc(f.ate) + '"></label>'
    + '<label class="fin-field">Rota<select id="fin-rota">' + opcao("", "Todas as rotas", f.rota) + rotas + "</select></label>"
    + '<label class="fin-field">Rede<select id="fin-rede">' + opcao("", "Todas as redes", f.rede) + redes + "</select></label>"
    + "</div><div class=\"fin-row\">"
    + '<label class="fin-field">Código<span class="fin-code"><input id="fin-cod" type="text" value="' + esc(f.codigo) + '"><button class="btn" type="button" data-act="fin-buscar">Buscar</button></span></label>'
    + '<label class="fin-field fin-grow">Nome<select id="fin-nome" class="fin-nome">' + opcao("", "Todos", f.pessoaId) + nomes + "</select></label>"
    + '<label class="fin-checkline"><input id="fin-juros" type="checkbox"' + (f.juros ? " checked" : "") + "> Incluir juros <span class=\"muted\">0,1% ao dia sobre o vencido</span></label>"
    + '<label class="fin-field">(S) Desconto pedido<input id="fin-desc-ped" class="fin-money" type="text" value="' + esc(f.descPedido) + '"></label>'
    + '<label class="fin-field">(S) Desconto boleto<input id="fin-desc-bol" class="fin-money" type="text" value="' + esc(f.descBoleto) + '"></label>'
    + '<button class="btn" type="button" data-act="fin-aceite">Imprimir aceite</button>'
    + '<button class="btn" type="button" data-act="fin-valores">Valores do ' + quem + "</button>"
    + '<label class="fin-field">Prazo (dias)<input id="fin-prazo" type="text" inputmode="numeric" value="' + esc(f.prazo) + '" title="Mostra títulos que vencem até hoje mais esses dias"></label>'
    + "</div></fieldset>"
    + (state.flash ? '<div class="flash">' + esc(state.flash) + "</div>" : "")
    + '<div class="fin-tabs">' + abas.map(function (a) {
      return '<button type="button" class="fin-tab' + (f.aba === a[0] ? " on" : "") + '" data-act="fin-aba" data-aba="' + a[0] + '">' + esc(a[1]) + "</button>";
    }).join("") + "</div>"
    + miolo
    + '<div class="fin-foot"><label class="fin-field">Data do pagamento<input id="fin-data-pag" type="date" value="' + esc(f.dataPag) + '"></label>'
    + '<label class="fin-field">Valor total<input id="fin-tot-valor" type="text" readonly value="' + esc(brl(tot.valor)) + '"></label>'
    + '<label class="fin-field">Valor desconto<input id="fin-tot-desc" type="text" readonly value="' + esc(brl(tot.desc)) + '"></label>'
    + '<label class="fin-field">Valor pago<input id="fin-tot-pago" type="text" readonly value="' + esc(brl(tot.pago)) + '"></label>'
    + '<div class="paykeys"><button class="btn paykey" type="button" data-act="fin-pagar" data-forma="dinheiro"><kbd>F1</kbd> Dinheiro</button>'
    + '<button class="btn paykey" type="button" data-act="fin-pagar" data-forma="cheque"><kbd>F2</kbd> Cheque</button>'
    + '<button class="btn paykey" type="button" data-act="fin-pagar" data-forma="boleto"><kbd>F3</kbd> Boleto</button>'
    + '<button class="btn paykey" type="button" data-act="fin-pagar" data-forma="deposito"><kbd>F5</kbd> Depósito</button></div>'
    + '<button class="btn fin-fechar" type="button" data-act="fin-excluir">Excluir</button></div></div>';
}

function viewMovs() {
  const rows = filtra(data.movs, [function (m) { return nomeProd(m.produtoId); }, "doc", "origem", "tipo"]);
  const cols = [
    { label: "Data", val: function (m) { return dataBR(m.data); } },
    { label: "Tipo", html: function (m) { return pill(m.tipo); } },
    { label: "Produto", val: function (m) { return nomeProd(m.produtoId); } },
    { label: "Qtd", num: true, val: function (m) { return qtdFmt(m.qtd, unProd(m.produtoId)); } },
    { label: "Documento", val: function (m) { return m.doc; } },
    { label: "Origem", val: function (m) { return m.origem; } }
  ];
  return layout(cabeca("Movimentação", "Cada conferência, faturamento, estorno ou ajuste passa por aqui.", "")
    + busca("Buscar produto ou documento") + tabela(cols, rows, "mov"));
}

function viewFrotas() {
  const cards = data.veiculos.map(function (v) {
    return '<article class="veh"><div class="placa">' + esc(v.placa) + "</div><strong>" + esc(v.nome) + "</strong><p>" + pill(v.status) + "</p><p class=\"muted\">" + esc(v.rota) + " · " + esc(v.motorista) + "</p></article>";
  }).join("");
  return cabeca("Frota", "Quem está em rota e quem está no pátio.", "") + '<div class="veh-grid">' + cards + "</div>";
}

function viewAgenda() {
  const linhas = data.agenda.map(function (a) {
    return '<label class="agenda-row' + (a.feito ? " feito" : "") + '" data-act="agenda" data-id="' + esc(a.id) + '"><input type="checkbox"' + (a.feito ? " checked" : "") + '><span class="hora">' + esc(a.hora) + '</span><span><b>' + esc(a.titulo) + '</b><br><span class="muted">' + esc(a.local) + "</span></span></label>";
  }).join("");
  return '<div class="panel help">' + cabeca("Agenda", "Compromissos do galpão neste dia.", "") + linhas + "</div>";
}

function viewRelatorios() {
  const hoje = data.notas.filter(function (n) { return n.data === TODAY() && n.status !== "cancelada" && n.status !== "rascunho"; });
  const abertos = data.financeiro.filter(function (f) { const s = sitFin(f); return s === "aberto" || s === "atrasado"; });
  const pedidos = data.pedidos.filter(function (p) { return p.status !== "faturado"; });
  return cabeca("Relatórios", "Leituras diretas do que está lançado. Nada aqui é arquivo da SEFAZ.", "")
    + '<section class="panel" style="margin-bottom:8px"><h2>Notas de hoje, fora rascunho e cancelada</h2>' + tabela(colsNota(), hoje, "nf") + "</section>"
    + '<section class="panel" style="margin-bottom:8px"><h2>Abaixo do mínimo</h2>' + tabela([
      { label: "Produto", val: function (p) { return p.nome; } },
      { label: "Local", val: function (p) { return p.local; } },
      { label: "Saldo", num: true, val: function (p) { return qtdFmt(p.saldo, p.un); } },
      { label: "Mínimo", num: true, val: function (p) { return qtdFmt(p.minimo, p.un); } }
    ], abaixoMinimo(), "produto") + "</section>"
    + '<section class="panel" style="margin-bottom:8px"><h2>Contas em aberto</h2>' + tabela([
      { label: "Vencimento", val: function (f) { return dataBR(f.vencimento); } },
      { label: "Pessoa", val: function (f) { return nomePessoa(f.pessoaId); } },
      { label: "Histórico", val: function (f) { return f.hist; } },
      { label: "Valor", num: true, val: function (f) { return brl(f.valor); } },
      { label: "Situação", html: function (f) { return pill(sitFin(f)); } }
    ], abertos, "fin") + "</section>"
    + '<section class="panel"><h2>Pedidos sem faturar</h2>' + tabela([
      { label: "Pedido", num: true, val: function (p) { return p.numero; } },
      { label: "Cliente", val: function (p) { return nomePessoa(p.clienteId); } },
      { label: "Valor", num: true, val: function (p) { return brl(totalItens(p.itens)); } },
      { label: "Situação", html: function (p) { return pill(p.status); } }
    ], pedidos, "pedido") + "</section>";
}

function viewFiscais() {
  let lista = data.notas.slice();
  if (state.fisFiltro === "entrada" || state.fisFiltro === "saida") {
    lista = lista.filter(function (n) { return n.tipo === state.fisFiltro; });
  } else if (state.fisFiltro !== "todas") {
    lista = lista.filter(function (n) { return n.status === state.fisFiltro; });
  }
  lista = filtra(lista, [function (n) { return nomePessoa(n.pessoaId); }, "numero", "status"]);
  const chips = [
    ["todas", "Todas"],
    ["entrada", "Entradas"],
    ["saida", "Saídas"],
    ["a_conferir", "A conferir"],
    ["faturada", "Faturadas"],
    ["cancelada", "Canceladas"]
  ].map(function (c) {
    return '<button type="button" class="chip' + (state.fisFiltro === c[0] ? " on" : "") + '" data-act="fis-filtro" data-filtro="' + c[0] + '">' + c[1] + "</button>";
  }).join("");
  const cols = colsNota().concat([
    { label: "Chave (demonstração)", val: function (n) { return chaveFmt(chaveDe(n)); } }
  ]);
  return layout(cabeca("Arquivos fiscais", "Modelo 55, só para controle interno. Esta chave é de demonstração e não existe na SEFAZ.", "")
    + '<div class="searchrow">' + chips + '<input id="q" type="search" placeholder="Buscar nota" value="' + esc(state.q) + '"></div>'
    + tabela(cols, lista, "nf"));
}

function viewConfig() {
  const c = data.config;
  return '<form class="panel" data-act="noop">' + cabeca("Configurações", "O nome da empresa aparece no topo e no rodapé, como no sistema que vocês já usam.", "")
    + '<div class="form-grid"><label>Razão social<input id="cfg-razao" value="' + esc(c.razao) + '"></label>'
    + '<label>Nome fantasia<input id="cfg-fantasia" value="' + esc(c.fantasia) + '"></label>'
    + '<label>Usuário desta estação<input id="cfg-usuario" value="' + esc(c.usuario) + '"></label>'
    + '<label>Série padrão da nota<input id="cfg-serie" value="' + esc(c.serie) + '"></label>'
    + '<label class="full">Onde está a base<input id="cfg-base" value="' + esc(c.base) + '"></label></div>'
    + '<div class="sheet-foot"><p class="aviso">Sem transmissão à SEFAZ.</p><button class="btn btn-primary" type="button" data-act="salvar-config">Salvar</button></div></form>';
}

function viewFerramentas() {
  const onde = usandoServidor
    ? "A base fica no arquivo deste computador. O navegador só mostra a tela."
    : "A base fica neste navegador, neste computador.";
  return '<div class="panel help">' + cabeca("Ferramentas", onde, "")
    + "<p>Exporte um arquivo se quiser guardar a movimentação fora daqui. Restaurar a demonstração apaga o que foi lançado nesta máquina e volta a cópia inicial.</p>"
    + '<div class="modactions"><button class="btn btn-primary" type="button" data-act="exportar">Exportar backup</button>'
    + '<button class="btn" type="button" data-act="restaurar">Restaurar demonstração</button></div>'
    + '<p style="margin-top:14px"><label>Importar backup<input id="import-file" type="file" accept="application/json"></label></p></div>';
}

function viewAjuda() {
  return '<article class="panel help">' + cabeca("Como esta tela foi organizada", "O desenho segue o sistema que o galpão já usa. O miolo, que antes abria vazio, agora é o trabalho do dia.", "")
    + "<p>Em cima ficam o nome do sistema, o menu e a faixa de ícones. As abas guardam os módulos abertos. O rodapé mostra o dia, o usuário, a empresa e onde está a base.</p>"
    + "<h2>O caminho da mercadoria</h2>"
    + "<p>A nota de entrada cai na doca como “a conferir”. Conferir soma o saldo e gera uma conta a pagar. O pedido de venda, depois de separado, vira nota de saída, baixa o estoque e gera uma conta a receber. Cancelar a nota desfaz o estoque, se ele já tinha sido mexido.</p>"
    + "<p>No Financeiro, a baixa é a tela de movimentação: filtra o título, marca a coluna Baixa e escolhe dinheiro, cheque, boleto ou depósito. O retorno do banco não é lido aqui.</p>"
    + "<h2>O que isto não faz</h2>"
    + "<p>Não assina XML, não pede certificado e não envia nada à SEFAZ. A chave exibida em Arquivos fiscais é só um número de exemplo para a equipe se acostumar com a coluna. Quando for a hora de emitir de verdade, isso continua num emissor autorizado.</p>"
    + "<p>Os nomes de clientes, sítios e placas são de demonstração, para a tela não abrir em branco. Dá para trocar em Cadastros e em Configurações.</p></article>";
}

function itensHtml(itens) {
  return "<ul>" + itens.map(function (it) {
    return "<li>" + esc(nomeProd(it.produtoId)) + " — " + esc(qtdFmt(it.qtd, unProd(it.produtoId))) + " × " + esc(brl(it.valor)) + "</li>";
  }).join("") + "</ul>";
}

function detalheNf(id) {
  const nf = data.notas.find(function (n) { return n.id === id; });
  if (!nf) return "";
  const botoes = [];
  if (nf.tipo === "entrada" && (nf.status === "a_conferir" || nf.status === "divergente")) {
    botoes.push('<button class="btn btn-primary" type="button" data-act="conferir" data-id="' + esc(nf.id) + '">Conferir entrada</button>');
    botoes.push('<button class="btn" type="button" data-act="divergir" data-id="' + esc(nf.id) + '">Registrar divergência</button>');
    botoes.push('<button class="btn" type="button" data-act="editar-nota" data-id="' + esc(nf.id) + '">Editar</button>');
  }
  if (nf.tipo === "saida" && nf.status === "rascunho") {
    botoes.push('<button class="btn btn-primary" type="button" data-act="faturar-nota" data-id="' + esc(nf.id) + '">Faturar</button>');
    botoes.push('<button class="btn" type="button" data-act="editar-nota" data-id="' + esc(nf.id) + '">Editar</button>');
  }
  if (nf.status !== "cancelada") {
    botoes.push('<button class="btn" type="button" data-act="romaneio" data-id="' + esc(nf.id) + '">Romaneio</button>');
    botoes.push('<button class="btn btn-danger" type="button" data-act="cancelar-nota" data-id="' + esc(nf.id) + '">Cancelar nota</button>');
  }
  return "<h2>NF " + esc(nf.numero) + "</h2>" + pill(nf.tipo) + " " + pill(nf.status)
    + "<dl><dt>Participante</dt><dd>" + esc(nomePessoa(nf.pessoaId)) + "</dd>"
    + "<dt>Emissão</dt><dd>" + esc(dataBR(nf.data)) + "</dd>"
    + "<dt>Série / CFOP</dt><dd>" + esc(nf.serie) + " · " + esc(nf.cfop) + "</dd>"
    + "<dt>Doca</dt><dd>" + esc(nf.doca || "—") + "</dd>"
    + "<dt>Conferente</dt><dd>" + esc(nf.conferente || "—") + "</dd>"
    + "<dt>Total</dt><dd>" + esc(brl(totalNf(nf))) + "</dd></dl>"
    + itensHtml(nf.itens)
    + (nf.obs ? "<p>" + esc(nf.obs) + "</p>" : "")
    + '<p class="muted">' + esc(chaveFmt(chaveDe(nf))) + "</p>"
    + '<div class="actions">' + botoes.join("") + "</div>";
}

function detalhePedido(id) {
  const ped = data.pedidos.find(function (p) { return p.id === id; });
  if (!ped) return "";
  const botoes = [];
  if (ped.status === "aberto") botoes.push('<button class="btn" type="button" data-act="separar" data-id="' + esc(ped.id) + '">Marcar separado</button>');
  if (ped.status === "aberto" || ped.status === "separado") botoes.push('<button class="btn btn-primary" type="button" data-act="faturar-pedido" data-id="' + esc(ped.id) + '">Faturar</button>');
  if (ped.nfId) botoes.push('<button class="btn" type="button" data-act="goto-nf" data-id="' + esc(ped.nfId) + '">Abrir nota</button>');
  return "<h2>Pedido " + esc(ped.numero) + "</h2>" + pill(ped.status)
    + "<dl><dt>Cliente</dt><dd>" + esc(nomePessoa(ped.clienteId)) + "</dd>"
    + "<dt>Data</dt><dd>" + esc(dataBR(ped.data)) + "</dd>"
    + "<dt>Total</dt><dd>" + esc(brl(totalItens(ped.itens))) + "</dd></dl>"
    + itensHtml(ped.itens)
    + '<div class="actions">' + botoes.join("") + "</div>";
}

function detalhePessoa(id) {
  const p = pessoa(id);
  if (!p) return "";
  const notas = data.notas.filter(function (n) { return n.pessoaId === id; });
  return "<h2>" + esc(p.nome) + "</h2><dl><dt>Cidade</dt><dd>" + esc(p.cidade) + "</dd><dt>Telefone</dt><dd>" + esc(p.fone) + "</dd><dt>Documento</dt><dd>" + esc(p.documento) + "</dd></dl>"
    + "<h2>Notas</h2>" + (notas.length ? "<ul>" + notas.map(function (n) {
      return "<li>NF " + esc(n.numero) + " · " + esc(dataBR(n.data)) + " · " + esc(brl(totalNf(n))) + "</li>";
    }).join("") + "</ul>" : "<p class=\"muted\">Nenhuma nota ainda.</p>");
}

function detalheProduto(id) {
  const p = produto(id);
  if (!p) return "";
  const movs = data.movs.filter(function (m) { return m.produtoId === id; }).slice(0, 6);
  return "<h2>" + esc(p.nome) + "</h2><dl><dt>Saldo</dt><dd>" + esc(qtdFmt(p.saldo, p.un)) + "</dd><dt>Mínimo</dt><dd>" + esc(qtdFmt(p.minimo, p.un)) + "</dd><dt>Local</dt><dd>" + esc(p.local) + "</dd><dt>NCM</dt><dd>" + esc(p.ncm) + "</dd><dt>Custo</dt><dd>" + esc(brl(p.custo)) + "</dd><dt>Venda</dt><dd>" + esc(brl(p.venda)) + "</dd></dl>"
    + "<h2>Últimos movimentos</h2>" + (movs.length ? "<ul>" + movs.map(function (m) {
      return "<li>" + esc(dataBR(m.data)) + " · " + esc(m.tipo) + " " + esc(qtdFmt(m.qtd, p.un)) + " · " + esc(m.doc) + "</li>";
    }).join("") + "</ul>" : "<p class=\"muted\">Sem movimento.</p>")
    + '<div class="actions"><button class="btn" type="button" data-act="ajuste" data-id="' + esc(p.id) + '">Ajustar saldo</button></div>';
}

function detalheFin(id) {
  const f = data.financeiro.find(function (x) { return x.id === id; });
  if (!f) return "";
  const s = sitFin(f);
  const baixa = (s === "aberto" || s === "atrasado")
    ? '<div class="actions"><button class="btn btn-primary" type="button" data-act="baixar" data-id="' + esc(f.id) + '">Levar para a baixa</button></div>'
    : "";
  return "<h2>" + esc(brl(f.valor)) + "</h2>" + pill(f.tipo) + " " + pill(s)
    + "<dl><dt>Pessoa</dt><dd>" + esc(nomePessoa(f.pessoaId)) + "</dd><dt>Vencimento</dt><dd>" + esc(dataBR(f.vencimento)) + "</dd><dt>Histórico</dt><dd>" + esc(f.hist) + "</dd></dl>" + baixa;
}

function painel() {
  if (!state.sel) return "";
  const id = state.sel.id;
  let inner = "";
  if (state.sel.kind === "nf") inner = detalheNf(id);
  else if (state.sel.kind === "pedido") inner = detalhePedido(id);
  else if (state.sel.kind === "cliente" || state.sel.kind === "fornecedor") inner = detalhePessoa(id);
  else if (state.sel.kind === "produto") inner = detalheProduto(id);
  else if (state.sel.kind === "fin") inner = detalheFin(id);
  if (!inner) return "";
  return '<aside class="detail">' + inner + "</aside>";
}

function renderWork() {
  const v = state.view;
  let html = "";
  if (v === "principal") html = viewPrincipal();
  else if (v === "compras") html = viewNotas("Compras", "Notas de entrada do produtor e do fornecedor.", data.notas.filter(function (n) { return n.tipo === "entrada"; }), '<button class="btn btn-primary" type="button" data-act="nova-nota" data-tipo="entrada">Nova NF de entrada</button>');
  else if (v === "recebimento") html = viewNotas("Recebimento", "Só o que ainda está na doca.", data.notas.filter(function (n) { return n.tipo === "entrada" && (n.status === "a_conferir" || n.status === "divergente"); }), '<button class="btn btn-primary" type="button" data-act="nova-nota" data-tipo="entrada">Nova NF de entrada</button>');
  else if (v === "clientes") html = viewPessoas("clientes");
  else if (v === "fornecedores") html = viewPessoas("fornecedores");
  else if (v === "produtos" || v === "estoque") html = viewProdutos();
  else if (v === "pedidos") html = viewPedidos();
  else if (v === "vendas") html = viewVendas();
  else if (v === "faturamento") html = viewFaturamento();
  else if (v === "financeiro") html = viewFinanceiro();
  else if (v === "movimentacao") html = viewMovs();
  else if (v === "frotas") html = viewFrotas();
  else if (v === "agenda") html = viewAgenda();
  else if (v === "relatorios") html = viewRelatorios();
  else if (v === "fiscais") html = viewFiscais();
  else if (v === "configuracoes") html = viewConfig();
  else if (v === "ferramentas") html = viewFerramentas();
  else if (v === "ajuda") html = viewAjuda();
  const box = document.getElementById("workspace");
  box.classList.toggle("fin-mode", v === "financeiro");
  box.innerHTML = html;
}

function renderShell() {
  const c = data.config;
  document.getElementById("titlebar").innerHTML = '<div class="title-left"><strong>Galpão Fiscal</strong><span>Controle do galpão e notas fiscais · versão 1.0</span></div><div class="title-right">' + esc(c.fantasia) + "</div>";
  document.getElementById("menubar").innerHTML = MENU.map(function (m) {
    const aberto = state.menu === m[0];
    const pop = aberto ? '<div class="pop">' + m[2].map(function (item) {
      return '<button type="button" data-act="open" data-view="' + item[0] + '">' + esc(item[1]) + "</button>";
    }).join("") + "</div>" : "";
    return '<div class="mitem"><button type="button" data-act="menu" data-menu="' + m[0] + '" aria-expanded="' + (aberto ? "true" : "false") + '">' + esc(m[1]) + "</button>" + pop + "</div>";
  }).join("");
  const fila = data.notas.filter(function (n) { return n.tipo === "entrada" && (n.status === "a_conferir" || n.status === "divergente"); }).length;
  document.getElementById("toolbar").innerHTML = TOOLS.map(function (t) {
    const badge = t[0] === "recebimento" && fila ? '<span class="badge">' + fila + "</span>" : "";
    return '<button type="button" class="tool' + (state.view === t[0] ? " active" : "") + '" data-act="open" data-view="' + t[0] + '">' + badge + icon(t[2]) + "<span>" + esc(t[1]) + "</span></button>";
  }).join("") + '<button type="button" class="tool danger" data-act="sair">' + icon("sair") + "<span>Sair</span></button>";
  document.getElementById("tabstrip").innerHTML = state.tabs.map(function (t) {
    return '<div class="tab' + (t.id === state.view ? " active" : "") + '" data-act="tab" data-view="' + t.id + '"><span>' + esc(t.label) + '</span><button type="button" class="x" data-act="close-tab" data-view="' + t.id + '" aria-label="Fechar aba">×</button></div>';
  }).join("");
  document.getElementById("statusbar").innerHTML = "<b>GALPÃO FISCAL 1.0</b><span>" + esc(hojeLongo()) + "</span><span>Usuário: " + esc(c.usuario) + "</span><span>" + esc(c.razao) + "</span><span>" + esc(c.base) + "</span>";
}

function renderLock() {
  const lock = document.getElementById("lock");
  document.getElementById("shell").hidden = true;
  lock.hidden = false;
  lock.innerHTML = '<div class="lock-card"><h1>Galpão Fiscal</h1><p>Sessão encerrada para ' + esc(data.config.usuario) + ".</p><p>" + esc(data.config.razao) + '</p><button class="btn btn-primary" type="button" data-act="entrar">Entrar novamente</button></div>';
}

function renderAll() {
  if (state.locked) { renderLock(); return; }
  document.getElementById("shell").hidden = false;
  document.getElementById("lock").hidden = true;
  renderShell();
  renderWork();
}

function openView(id) {
  state.view = id;
  state.q = "";
  state.menu = null;
  state.flash = "";
  state.sel = null;
  if (!state.tabs.some(function (t) { return t.id === id; })) state.tabs.push({ id: id, label: VIEWS[id] || id });
  renderAll();
}

function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
function openModal(html) { document.getElementById("modal-root").innerHTML = html; }

function confirmar(texto, fn) {
  state.yes = fn;
  openModal('<div class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Confirmar</strong><button type="button" data-act="close-modal" aria-label="Fechar">×</button></div><p style="padding:12px 12px 0">' + esc(texto) + '</p><div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Não</button> <button class="btn btn-primary" type="button" data-act="confirm-yes">Sim</button></span></div></div></div>');
}

function linhaItem(it) {
  const opts = '<option value="">Produto</option>' + data.produtos.map(function (p) {
    const sel = it && it.produtoId === p.id ? " selected" : "";
    return '<option value="' + p.id + '"' + sel + ">" + esc(p.nome) + " (" + esc(p.un) + ")</option>";
  }).join("");
  const q = it ? String(it.qtd).replace(".", ",") : "";
  const v = it ? Number(it.valor).toFixed(2).replace(".", ",") : "";
  return "<tr><td><select name=\"produto\">" + opts + '</select></td><td><input name="qtd" inputmode="decimal" value="' + esc(q) + '" placeholder="Qtd"></td><td><input name="valor" inputmode="decimal" value="' + esc(v) + '" placeholder="0,00"></td><td><button class="btn" type="button" data-act="del-row" aria-label="Remover item">×</button></td></tr>';
}

function modalNota(tipo, existente) {
  const entrada = (existente ? existente.tipo : tipo) === "entrada";
  const pessoas = entrada ? data.fornecedores : data.clientes;
  const opts = pessoas.map(function (p) {
    const sel = existente && existente.pessoaId === p.id ? " selected" : "";
    return '<option value="' + p.id + '"' + sel + ">" + esc(p.nome) + "</option>";
  }).join("");
  const docas = '<option value="">Sem doca</option>' + DOCAS.map(function (d) {
    const sel = existente && existente.doca === d ? " selected" : "";
    return '<option' + sel + ">" + esc(d) + "</option>";
  }).join("");
  const itens = (existente && existente.itens.length ? existente.itens : [null]).map(linhaItem).join("");
  const numero = existente ? existente.numero : proximoNumero(entrada ? "entrada" : "saida");
  openModal('<form class="backdrop"><div class="sheet"><div class="sheet-head"><strong>' + (entrada ? "Nota de entrada" : "Nota de saída") + '</strong><button type="button" data-act="close-modal" aria-label="Fechar">×</button></div>'
    + '<div class="form-grid"><label>Participante<select id="nf-pessoa">' + opts + "</select></label>"
    + '<label>Número<input id="nf-numero" value="' + esc(numero) + '"></label>'
    + '<label>Série<input id="nf-serie" value="' + esc(existente ? existente.serie : data.config.serie) + '"></label>'
    + '<label>Emissão<input id="nf-data" type="date" value="' + esc(existente ? existente.data : TODAY()) + '"></label>'
    + '<label>CFOP<input id="nf-cfop" value="' + esc(existente ? existente.cfop : (entrada ? "1102" : "5102")) + '"></label>'
    + '<label>Doca<select id="nf-doca">' + docas + "</select></label>"
    + '<label class="full">Observação<input id="nf-obs" value="' + esc(existente ? existente.obs : "") + '"></label></div>'
    + '<div style="padding:0 12px"><table class="sheet-table"><thead><tr><th>Produto</th><th>Qtd</th><th>Valor un.</th><th></th></tr></thead><tbody id="itens-body">' + itens + "</tbody></table>"
    + '<p><button class="btn" type="button" data-act="add-item">Adicionar item</button></p></div>'
    + '<input type="hidden" id="nf-tipo" value="' + (entrada ? "entrada" : "saida") + '">'
    + '<input type="hidden" id="nf-id" value="' + esc(existente ? existente.id : "") + '">'
    + '<div class="sheet-foot"><strong id="nf-total"></strong><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-nota">Gravar</button></span></div></div></form>');
  atualizarTotal();
}

function lerItens() {
  return Array.prototype.map.call(document.querySelectorAll("#itens-body tr"), function (tr) {
    return {
      produtoId: tr.querySelector("[name=produto]").value,
      qtd: num(tr.querySelector("[name=qtd]").value),
      valor: num(tr.querySelector("[name=valor]").value)
    };
  }).filter(function (it) { return it.produtoId && it.qtd > 0 && !Number.isNaN(it.valor); });
}
function atualizarTotal() {
  const el = document.getElementById("nf-total");
  if (!el) return;
  el.textContent = brl(totalItens(lerItens()));
}
function salvarNota() {
  const itens = lerItens();
  if (!itens.length) {
    openModal('<div class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Falta o item</strong><button type="button" data-act="close-modal">×</button></div><p style="padding:12px">Inclua produto, quantidade e valor.</p><div class="sheet-foot"><span></span><button class="btn btn-primary" type="button" data-act="close-modal">Fechar</button></div></div></div>');
    return;
  }
  const tipo = document.getElementById("nf-tipo").value;
  const numero = parseInt(document.getElementById("nf-numero").value, 10);
  if (!numero) return;
  const dup = data.notas.some(function (n) {
    return n.tipo === tipo && Number(n.numero) === numero && n.id !== document.getElementById("nf-id").value;
  });
  if (dup) {
    state.flash = "Já existe uma nota desse tipo com esse número.";
    closeModal();
    renderAll();
    return;
  }
  const rec = {
    tipo: tipo,
    numero: numero,
    serie: document.getElementById("nf-serie").value || "1",
    pessoaId: document.getElementById("nf-pessoa").value,
    cfop: document.getElementById("nf-cfop").value || (tipo === "entrada" ? "1102" : "5102"),
    data: document.getElementById("nf-data").value || TODAY(),
    doca: document.getElementById("nf-doca").value,
    obs: document.getElementById("nf-obs").value,
    itens: itens
  };
  const id = document.getElementById("nf-id").value;
  if (id) {
    const nf = data.notas.find(function (n) { return n.id === id; });
    if (!nf || nf.estoqueAplicado) return;
    Object.assign(nf, rec);
  } else {
    data.notas.unshift(Object.assign({
      id: uid(),
      status: tipo === "entrada" ? "a_conferir" : "rascunho",
      estoqueAplicado: false,
      conferente: ""
    }, rec));
  }
  save();
  closeModal();
  state.flash = tipo === "entrada"
    ? "Entrada gravada. Ela está na fila da doca até alguém conferir."
    : "Saída em rascunho. O estoque só baixa quando faturar.";
  state.sel = { kind: "nf", id: id || data.notas[0].id };
  renderAll();
}

function modalPessoa(tipo) {
  const titulo = tipo === "clientes" ? "Novo cliente" : "Novo fornecedor";
  openModal('<form class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>' + titulo + '</strong><button type="button" data-act="close-modal">×</button></div>'
    + '<div class="form-grid"><label class="full">Nome<input id="ps-nome"></label><label>Cidade<input id="ps-cidade"></label><label>Telefone<input id="ps-fone"></label><label class="full">Documento<input id="ps-doc" placeholder="a cadastrar"></label></div>'
    + '<input type="hidden" id="ps-tipo" value="' + tipo + '">'
    + '<div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-pessoa">Gravar</button></span></div></div></form>');
}
function modalProduto() {
  openModal('<form class="backdrop"><div class="sheet"><div class="sheet-head"><strong>Novo produto</strong><button type="button" data-act="close-modal">×</button></div>'
    + '<div class="form-grid"><label class="full">Nome<input id="pr-nome"></label><label>Unidade<input id="pr-un" value="kg"></label><label>NCM<input id="pr-ncm"></label><label>Local<select id="pr-local"><option>Câmara 1</option><option>Câmara 2</option><option>Salão</option><option>Seco</option></select></label><label>Custo<input id="pr-custo" placeholder="0,00"></label><label>Venda<input id="pr-venda" placeholder="0,00"></label><label>Saldo inicial<input id="pr-saldo" value="0"></label><label>Mínimo<input id="pr-min" value="0"></label></div>'
    + '<div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-produto">Gravar</button></span></div></div></form>');
}
function modalPedido() {
  const opts = data.clientes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.nome) + "</option>"; }).join("");
  openModal('<form class="backdrop"><div class="sheet"><div class="sheet-head"><strong>Novo pedido</strong><button type="button" data-act="close-modal">×</button></div>'
    + '<div class="form-grid"><label class="full">Cliente<select id="ped-cliente">' + opts + "</select></label></div>"
    + '<div style="padding:0 12px"><table class="sheet-table"><thead><tr><th>Produto</th><th>Qtd</th><th>Valor un.</th><th></th></tr></thead><tbody id="itens-body">' + linhaItem(null) + "</tbody></table>"
    + '<p><button class="btn" type="button" data-act="add-item">Adicionar item</button></p></div>'
    + '<div class="sheet-foot"><strong id="nf-total"></strong><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-pedido">Gravar</button></span></div></div></form>');
  atualizarTotal();
}
function modalAjuste(id) {
  const opts = data.produtos.map(function (p) {
    return '<option value="' + p.id + '"' + (p.id === id ? " selected" : "") + ">" + esc(p.nome) + " · saldo " + esc(qtdFmt(p.saldo, p.un)) + "</option>";
  }).join("");
  openModal('<form class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Ajuste de estoque</strong><button type="button" data-act="close-modal">×</button></div>'
    + '<div class="form-grid"><label class="full">Produto<select id="aj-prod">' + opts + '</select></label><label class="full">Novo saldo<input id="aj-saldo" placeholder="0"></label><label class="full">Motivo<input id="aj-motivo" value="Contagem de galpão"></label></div>'
    + '<div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-ajuste">Lançar ajuste</button></span></div></div></form>');
}
function modalDivergir(id) {
  openModal('<form class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Divergência</strong><button type="button" data-act="close-modal">×</button></div>'
    + '<div class="form-grid"><label class="full">O que não fechou<textarea id="dv-motivo"></textarea></label></div>'
    + '<input type="hidden" id="dv-id" value="' + esc(id) + '">'
    + '<div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Cancelar</button> <button class="btn btn-primary" type="button" data-act="salvar-div">Gravar</button></span></div></div></form>');
}

function romaneioHtml(nf) {
  const linhas = nf.itens.map(function (it) {
    return "<tr><td>" + esc(nomeProd(it.produtoId)) + "</td><td>" + esc(qtdFmt(it.qtd, unProd(it.produtoId))) + "</td><td></td></tr>";
  }).join("");
  return "<h1>Romaneio de conferência</h1><p>" + esc(data.config.razao) + "</p><p>Uso interno do galpão. Não é documento fiscal.</p>"
    + "<p>NF " + esc(nf.numero) + " · " + esc(nomePessoa(nf.pessoaId)) + " · " + esc(nf.doca || "sem doca") + " · " + esc(dataBR(nf.data)) + "</p>"
    + "<table><thead><tr><th>Produto</th><th>Na nota</th><th>Contado</th></tr></thead><tbody>" + linhas + "</tbody></table>"
    + "<p>Conferente: ______________________ &nbsp; Data: ______________</p>";
}

function faltaEstoque(itens) {
  return itens.filter(function (it) {
    const p = produto(it.produtoId);
    return p && p.saldo < Number(it.qtd);
  }).map(function (it) { return nomeProd(it.produtoId); });
}

function onClick(e) {
  const menuEl = e.target.closest(".mitem");
  if (state.menu && !menuEl) state.menu = null;
  const el = e.target.closest("[data-act]");
  if (!el) {
    if (!menuEl) renderShell();
    return;
  }
  const act = el.dataset.act;
  if (act === "menu") {
    const m = MENU.find(function (x) { return x[0] === el.dataset.menu; });
    if (m[2].length === 1) { openView(m[2][0][0]); return; }
    state.menu = state.menu === m[0] ? null : m[0];
    renderShell();
    return;
  }
  if (act === "open") { openView(el.dataset.view); return; }
  if (act === "tab") { openView(el.dataset.view); return; }
  if (act === "close-tab") {
    const id = el.dataset.view;
    if (state.tabs.length === 1) return;
    const i = state.tabs.findIndex(function (t) { return t.id === id; });
    state.tabs.splice(i, 1);
    if (state.view === id) openView(state.tabs[Math.max(0, i - 1)].id);
    else renderShell();
    return;
  }
  if (act === "select") {
    if (state.view === "financeiro") readFinForm();
    state.sel = { kind: el.dataset.kind, id: el.dataset.id };
    renderWork();
    return;
  }
  if (act === "sair") { state.locked = true; state.menu = null; closeModal(); renderAll(); return; }
  if (act === "entrar") { state.locked = false; renderAll(); return; }
  if (act === "close-modal") { closeModal(); return; }
  if (act === "confirm-yes") {
    const fn = state.yes;
    state.yes = null;
    closeModal();
    if (fn) fn();
    return;
  }
  if (act === "nova-nota") { modalNota(el.dataset.tipo); return; }
  if (act === "editar-nota") {
    const nf = data.notas.find(function (n) { return n.id === el.dataset.id; });
    if (nf) modalNota(nf.tipo, nf);
    return;
  }
  if (act === "add-item") {
    document.getElementById("itens-body").insertAdjacentHTML("beforeend", linhaItem(null));
    return;
  }
  if (act === "del-row") {
    const body = el.closest("tbody");
    el.closest("tr").remove();
    if (!body.children.length) body.insertAdjacentHTML("beforeend", linhaItem(null));
    atualizarTotal();
    return;
  }
  if (act === "salvar-nota") { salvarNota(); return; }
  if (act === "nova-pessoa") { modalPessoa(el.dataset.tipo); return; }
  if (act === "salvar-pessoa") {
    const nome = document.getElementById("ps-nome").value.trim();
    if (!nome) return;
    const tipo = document.getElementById("ps-tipo").value;
    const lista = tipo === "clientes" ? data.clientes : data.fornecedores;
    const base = tipo === "clientes" ? 100 : 200;
    let n = base;
    lista.forEach(function (p) {
      const c = Number(p.codigo);
      if (c >= n) n = c + 1;
    });
    const rec = {
      id: uid(),
      nome: nome,
      cidade: document.getElementById("ps-cidade").value.trim(),
      fone: document.getElementById("ps-fone").value.trim(),
      documento: document.getElementById("ps-doc").value.trim() || "a cadastrar",
      codigo: String(n),
      rota: "",
      rede: tipo === "clientes" ? "Avulso" : "Produtor",
      prazo: 7
    };
    lista.unshift(rec);
    save();
    closeModal();
    state.flash = nome + " entrou no cadastro.";
    renderAll();
    return;
  }
  if (act === "novo-produto") { modalProduto(); return; }
  if (act === "salvar-produto") {
    const nome = document.getElementById("pr-nome").value.trim();
    if (!nome) return;
    data.produtos.unshift({
      id: uid(),
      nome: nome,
      un: document.getElementById("pr-un").value.trim() || "kg",
      ncm: document.getElementById("pr-ncm").value.trim(),
      local: document.getElementById("pr-local").value,
      custo: num(document.getElementById("pr-custo").value) || 0,
      venda: num(document.getElementById("pr-venda").value) || 0,
      saldo: num(document.getElementById("pr-saldo").value) || 0,
      minimo: num(document.getElementById("pr-min").value) || 0
    });
    save();
    closeModal();
    state.flash = nome + " entrou no estoque.";
    renderAll();
    return;
  }
  if (act === "novo-pedido") { modalPedido(); return; }
  if (act === "salvar-pedido") {
    const itens = lerItens();
    if (!itens.length) return;
    const nums = data.pedidos.map(function (p) { return Number(p.numero) || 0; });
    data.pedidos.unshift({
      id: uid(),
      numero: Math.max(0, ...nums) + 1,
      clienteId: document.getElementById("ped-cliente").value,
      data: TODAY(),
      status: "aberto",
      itens: itens
    });
    save();
    closeModal();
    state.flash = "Pedido aberto. Separe no galpão antes de faturar.";
    renderAll();
    return;
  }
  if (act === "conferir") {
    const id = el.dataset.id;
    confirmar("Lançar esta entrada no estoque e gerar a conta a pagar?", function () {
      conferir(id);
      state.flash = "Entrada conferida. Estoque e contas a pagar atualizados.";
      renderAll();
    });
    return;
  }
  if (act === "divergir") { modalDivergir(el.dataset.id); return; }
  if (act === "salvar-div") {
    const nf = data.notas.find(function (n) { return n.id === document.getElementById("dv-id").value; });
    if (nf) {
      nf.status = "divergente";
      nf.obs = document.getElementById("dv-motivo").value.trim() || "Divergência na conferência.";
      save();
    }
    closeModal();
    state.flash = "Nota marcada como divergente. O estoque não foi alterado.";
    renderAll();
    return;
  }
  if (act === "faturar-nota") {
    const id = el.dataset.id;
    const nf = data.notas.find(function (n) { return n.id === id; });
    const falta = nf ? faltaEstoque(nf.itens) : [];
    const extra = falta.length ? " Estoque curto em: " + falta.join(", ") + "." : "";
    confirmar("Faturar esta saída e baixar o estoque?" + extra, function () {
      faturarNota(nf);
      state.flash = "Saída faturada.";
      renderAll();
    });
    return;
  }
  if (act === "faturar-pedido") {
    const ped = data.pedidos.find(function (p) { return p.id === el.dataset.id; });
    if (!ped) return;
    const falta = faltaEstoque(ped.itens);
    const extra = (ped.status === "aberto" ? " Este pedido ainda não foi marcado como separado." : "")
      + (falta.length ? " Estoque curto em: " + falta.join(", ") + "." : "");
    confirmar("Gerar a nota de saída e baixar o estoque?" + extra, function () {
      const nf = faturarPedido(ped);
      state.flash = nf ? "Pedido faturado na NF " + nf.numero + "." : "Não foi possível faturar.";
      state.sel = nf ? { kind: "nf", id: nf.id } : state.sel;
      renderAll();
    });
    return;
  }
  if (act === "separar") {
    const ped = data.pedidos.find(function (p) { return p.id === el.dataset.id; });
    if (ped && ped.status === "aberto") {
      ped.status = "separado";
      save();
      state.flash = "Pedido " + ped.numero + " marcado como separado.";
      renderAll();
    }
    return;
  }
  if (act === "cancelar-nota") {
    const id = el.dataset.id;
    confirmar("Cancelar esta nota? Se o estoque já tiver sido mexido, o movimento é estornado.", function () {
      cancelarNota(id);
      state.flash = "Nota cancelada.";
      renderAll();
    });
    return;
  }
  if (act === "romaneio") {
    const nf = data.notas.find(function (n) { return n.id === el.dataset.id; });
    if (!nf) return;
    document.getElementById("print-root").innerHTML = romaneioHtml(nf);
    openModal('<div class="backdrop"><div class="sheet"><div class="sheet-head"><strong>Romaneio</strong><button type="button" data-act="close-modal">×</button></div><div style="padding:12px">' + romaneioHtml(nf) + '</div><div class="sheet-foot"><span></span><span><button class="btn" type="button" data-act="close-modal">Fechar</button> <button class="btn btn-primary" type="button" data-act="imprimir">Imprimir</button></span></div></div></div>');
    return;
  }
  if (act === "imprimir") { window.print(); return; }
  if (act === "baixar") {
    const f = data.financeiro.find(function (x) { return x.id === el.dataset.id; });
    if (!f) return;
    openView("financeiro");
    state.fin.tipo = f.tipo === "pagar" ? "pagar" : "receber";
    state.fin.pessoaId = f.pessoaId;
    state.fin.codigo = pessoa(f.pessoaId) ? String(pessoa(f.pessoaId).codigo || "") : "";
    state.fin.rota = "";
    state.fin.rede = "";
    state.fin.aba = "abertos";
    state.fin.marks = {};
    state.fin.marks[f.id] = true;
    state.sel = { kind: "fin", id: f.id };
    state.flash = "";
    renderAll();
    return;
  }
  if (act === "fin-aba") {
    readFinForm();
    state.fin.aba = el.dataset.aba;
    renderWork();
    return;
  }
  if (act === "fin-marca") {
    readFinForm();
    state.fin.marks[el.dataset.id] = el.checked;
    state.sel = { kind: "fin", id: el.dataset.id };
    renderWork();
    return;
  }
  if (act === "fin-buscar") {
    readFinForm();
    const cod = String(state.fin.codigo || "").trim();
    let p = pessoasVisiveis().find(function (x) { return String(x.codigo) === cod; });
    if (!p) {
      p = pessoasTipo().find(function (x) { return String(x.codigo) === cod; });
      if (p) { state.fin.rota = ""; state.fin.rede = ""; }
    }
    if (!p) { state.flash = "Não achei o código " + cod + "."; renderWork(); return; }
    state.fin.pessoaId = p.id;
    state.fin.codigo = String(p.codigo || "");
    state.fin.marks = {};
    state.flash = "";
    renderWork();
    return;
  }
  if (act === "fin-pagar") { executarBaixa(el.dataset.forma); return; }
  if (act === "fin-excluir") {
    readFinForm();
    const f = state.sel && state.sel.kind === "fin"
      ? data.financeiro.find(function (x) { return x.id === state.sel.id; })
      : null;
    if (f && f.status === "pago") {
      confirmar("Desfazer a baixa de " + (f.hist || brl(f.valor)) + "? O título volta em aberto. O estoque não muda.", function () {
        f.status = "aberto";
        f.valorPago = 0;
        f.desconto = 0;
        f.juros = 0;
        f.forma = "";
        f.dataPagamento = "";
        save();
        state.fin.aba = "abertos";
        state.flash = "Baixa desfeita. O título voltou em aberto.";
        renderAll();
      });
      return;
    }
    state.fin.marks = {};
    state.flash = "Tirei as marcas da baixa.";
    renderWork();
    return;
  }
  if (act === "fin-relatorio") {
    readFinForm();
    const lista = listaTitulos();
    papelFinanceiro("Relatório da movimentação", lista.length ? linhasPapel(lista) : "<p>Nenhum título com esse filtro.</p>");
    return;
  }
  if (act === "fin-aceite") {
    readFinForm();
    let lista = titulosMarcados();
    if (!lista.length && state.sel && state.sel.kind === "fin") {
      const um = data.financeiro.find(function (x) { return x.id === state.sel.id; });
      if (um) lista = [um];
    }
    if (!lista.length) { state.flash = "Marque um título ou selecione a linha para o aceite."; renderWork(); return; }
    papelFinanceiro("Aceite de títulos", linhasPapel(lista));
    return;
  }
  if (act === "fin-retorno") {
    openModal('<div class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Retorno bancário</strong><button type="button" data-act="close-modal">×</button></div><div style="padding:12px"><p>O arquivo de retorno do banco não é lido neste computador.</p><p>Para quitar um boleto, marque o título na coluna Baixa e use o botão Boleto.</p></div><div class="sheet-foot"><span></span><button class="btn" type="button" data-act="close-modal">Fechar</button></div></div></div>');
    return;
  }
  if (act === "fin-valores") {
    readFinForm();
    const p = pessoa(state.fin.pessoaId);
    if (!p) { state.flash = "Informe o código ou escolha o nome."; renderWork(); return; }
    const ab = data.financeiro.filter(function (t) {
      if (t.tipo !== state.fin.tipo || t.pessoaId !== p.id) return false;
      const s = sitFin(t);
      return s === "aberto" || s === "atrasado";
    });
    let soma = 0;
    let atraso = 0;
    ab.forEach(function (t) {
      soma += Number(t.valor) || 0;
      if (sitFin(t) === "atrasado") atraso += Number(t.valor) || 0;
    });
    openModal('<div class="backdrop"><div class="sheet narrow"><div class="sheet-head"><strong>Valores do ' + (state.fin.tipo === "pagar" ? "fornecedor" : "cliente") + '</strong><button type="button" data-act="close-modal">×</button></div><div style="padding:12px"><p><strong>' + esc(p.nome) + "</strong></p><p>" + ab.length + " título(s) em aberto, somando " + esc(brl(cents(soma))) + ".</p><p>Vencido: " + esc(brl(cents(atraso))) + '.</p></div><div class="sheet-foot"><span></span><button class="btn" type="button" data-act="close-modal">Fechar</button></div></div></div>');
    return;
  }
  if (act === "fin-filtro") { state.finFiltro = el.dataset.filtro; renderWork(); return; }
  if (act === "fis-filtro") { state.fisFiltro = el.dataset.filtro; renderWork(); return; }
  if (act === "ajuste") { modalAjuste(el.dataset.id || ""); return; }
  if (act === "salvar-ajuste") {
    const p = produto(document.getElementById("aj-prod").value);
    const novo = num(document.getElementById("aj-saldo").value);
    if (!p || Number.isNaN(novo)) return;
    const delta = round3(novo - p.saldo);
    p.saldo = round3(novo);
    if (delta !== 0) {
      data.movs.unshift({
        id: uid(),
        data: TODAY(),
        tipo: delta > 0 ? "entrada" : "saida",
        produtoId: p.id,
        qtd: Math.abs(delta),
        doc: "Ajuste",
        origem: document.getElementById("aj-motivo").value.trim() || "ajuste"
      });
    }
    save();
    closeModal();
    state.flash = "Saldo de " + p.nome + " ajustado.";
    renderAll();
    return;
  }
  if (act === "salvar-config") {
    data.config.razao = document.getElementById("cfg-razao").value.trim() || data.config.razao;
    data.config.fantasia = document.getElementById("cfg-fantasia").value.trim() || data.config.fantasia;
    data.config.usuario = document.getElementById("cfg-usuario").value.trim() || data.config.usuario;
    data.config.serie = document.getElementById("cfg-serie").value.trim() || "1";
    data.config.base = document.getElementById("cfg-base").value.trim() || data.config.base;
    save();
    state.flash = "Configuração salva.";
    renderAll();
    return;
  }
  if (act === "exportar") {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "backup-galpao-fiscal.json";
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  if (act === "restaurar") {
    confirmar("Restaurar os dados de demonstração? O que foi lançado neste navegador será substituído.", function () {
      data = clone(window.SEED);
      save();
      state.flash = "Demonstração restaurada.";
      renderAll();
    });
    return;
  }
  if (act === "goto-nf") {
    const id = el.dataset.id;
    openView("fiscais");
    state.sel = { kind: "nf", id: id };
    renderWork();
    return;
  }
  if (act === "agenda") {
    e.preventDefault();
    const item = data.agenda.find(function (a) { return a.id === el.dataset.id; });
    if (item) { item.feito = !item.feito; save(); renderWork(); }
  }
}

function onInput(e) {
  if (e.target.id === "q") {
    state.q = e.target.value;
    const pos = e.target.selectionStart;
    renderWork();
    const q = document.getElementById("q");
    if (q) { q.focus(); q.setSelectionRange(pos, pos); }
    return;
  }
  if (e.target.closest("#modal-root")) atualizarTotal();
}

function onChange(e) {
  if ((e.target.id && e.target.id.indexOf("fin-") === 0) || e.target.name === "fin-tipo") {
    onFinChange(e.target);
    return;
  }
  if (e.target.name === "produto") {
    const p = produto(e.target.value);
    const valor = e.target.closest("tr").querySelector("[name=valor]");
    const tipo = document.getElementById("nf-tipo");
    if (p && valor && !valor.value) {
      const preco = tipo && tipo.value === "saida" ? p.venda : (document.getElementById("ped-cliente") ? p.venda : p.custo);
      valor.value = preco.toFixed(2).replace(".", ",");
      atualizarTotal();
    }
  }
  if (e.target.id === "import-file" && e.target.files[0]) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const obj = JSON.parse(reader.result);
        if (!obj.notas || !obj.produtos || !obj.config) throw new Error("arquivo");
        data = obj;
        completarDemo();
        save();
        state.flash = "Backup importado.";
        renderAll();
      } catch (err) {
        state.flash = "Não consegui ler esse arquivo. Use um backup exportado por este sistema.";
        renderAll();
      }
    };
    reader.readAsText(e.target.files[0]);
  }
}

function onKey(e) {
  if (e.key === "Escape") {
    if (document.getElementById("modal-root").innerHTML) closeModal();
    else if (state.menu) { state.menu = null; renderShell(); }
    return;
  }
  if (e.key !== "F1" && e.key !== "F2" && e.key !== "F3") return;
  if (state.view !== "financeiro" || document.getElementById("modal-root").innerHTML) return;
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return;
  e.preventDefault();
  executarBaixa({ F1: "dinheiro", F2: "cheque", F3: "boleto" }[e.key]);
}

function ligarTela() {
  document.body.addEventListener("click", onClick);
  document.body.addEventListener("input", onInput);
  document.body.addEventListener("change", onChange);
  document.body.addEventListener("submit", function (e) { e.preventDefault(); });
  document.body.addEventListener("keydown", onKey);
  renderAll();
}
function abrirCom(obj) {
  data = obj;
  completarDemo();
  ligarTela();
}
document.getElementById("workspace").textContent = "Abrindo a base deste computador…";
const peloSistema = location.protocol === "http:" || location.protocol === "https:";
if (!peloSistema) {
  abrirCom(lerNavegador() || clone(window.SEED));
} else {
  fetch("/api/base", { cache: "no-store" }).then(function (r) {
    if (!r.ok) throw new Error("base");
    return r.json();
  }).then(function (obj) {
    if (!baseUtil(obj)) throw new Error("base");
    usandoServidor = true;
    abrirCom(obj);
  }).catch(function () {
    usandoServidor = false;
    abrirCom(lerNavegador() || clone(window.SEED));
    state.flash = "Abri a cópia deste navegador. O arquivo da base não respondeu.";
    renderAll();
  });
}
