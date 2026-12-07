/* Dados de demonstração. Não são documentos fiscais e não vão à SEFAZ. */
window.SEED = {
  config: {
    razao: "EMPORIO DO CAMPO JR LTDA",
    fantasia: "Empório do Campo",
    usuario: "LEIDIANE",
    serie: "1",
    base: "Base neste computador"
  },
  clientes: [
    { id: "c1", codigo: "101", nome: "Mercado Bom Preço", cidade: "Teresópolis", rota: "Teresópolis", rede: "Avulso", prazo: 7, fone: "(21) 90000-0001", documento: "a cadastrar" },
    { id: "c2", codigo: "102", nome: "Sacolão da Serra", cidade: "Petrópolis", rota: "Petrópolis", rede: "Avulso", prazo: 7, fone: "(21) 90000-0002", documento: "a cadastrar" },
    { id: "c3", codigo: "103", nome: "Restaurante Vila Nova", cidade: "Teresópolis", rota: "Teresópolis", rede: "Hotelaria", prazo: 14, fone: "(21) 90000-0003", documento: "a cadastrar" },
    { id: "c4", codigo: "104", nome: "Hortifruti Central", cidade: "Nova Friburgo", rota: "Friburgo", rede: "Avulso", prazo: 7, fone: "(21) 90000-0004", documento: "a cadastrar" },
    { id: "c5", codigo: "105", nome: "Hotel Serra Azul", cidade: "Teresópolis", rota: "Teresópolis", rede: "Hotelaria", prazo: 21, fone: "(21) 90000-0005", documento: "a cadastrar" },
    { id: "c6", codigo: "106", nome: "Mercearia do Bairro", cidade: "Guapimirim", rota: "Guapimirim", rede: "Avulso", prazo: 7, fone: "(21) 90000-0006", documento: "a cadastrar" },
    { id: "c7", codigo: "107", nome: "Empório Verde", cidade: "Teresópolis", rota: "Teresópolis", rede: "Rede própria", prazo: 7, fone: "(21) 90000-0007", documento: "a cadastrar" },
    { id: "c8", codigo: "108", nome: "Cozinha Industrial Norte", cidade: "Teresópolis", rota: "Teresópolis", rede: "Avulso", prazo: 14, fone: "(21) 90000-0008", documento: "a cadastrar" }
  ],
  fornecedores: [
    { id: "f1", codigo: "201", nome: "Sítio Boa Esperança", cidade: "Teresópolis", rota: "Teresópolis", rede: "Produtor", prazo: 7, fone: "(21) 91111-0001", documento: "a cadastrar" },
    { id: "f2", codigo: "202", nome: "Fazenda São José", cidade: "Sumidouro", rota: "Sumidouro", rede: "Produtor", prazo: 7, fone: "(21) 91111-0002", documento: "a cadastrar" },
    { id: "f3", codigo: "203", nome: "Hortifruti Serra", cidade: "Petrópolis", rota: "Petrópolis", rede: "Atacado", prazo: 7, fone: "(21) 91111-0003", documento: "a cadastrar" },
    { id: "f4", codigo: "204", nome: "Produtor Almeida", cidade: "Nova Friburgo", rota: "Friburgo", rede: "Produtor", prazo: 7, fone: "(21) 91111-0004", documento: "a cadastrar" },
    { id: "f5", codigo: "205", nome: "Cooperativa Verde Vale", cidade: "Teresópolis", rota: "Teresópolis", rede: "Cooperativa", prazo: 14, fone: "(21) 91111-0005", documento: "a cadastrar" },
    { id: "f6", codigo: "206", nome: "Banana do Vale", cidade: "Guapimirim", rota: "Guapimirim", rede: "Produtor", prazo: 7, fone: "(21) 91111-0006", documento: "a cadastrar" }
  ],
  produtos: [
    { id: "p1", nome: "Banana prata", un: "kg", ncm: "0803.90.00", custo: 2.4, venda: 3.4, saldo: 820, minimo: 200, local: "Câmara 2" },
    { id: "p2", nome: "Banana nanica", un: "kg", ncm: "0803.90.00", custo: 2.1, venda: 2.9, saldo: 640, minimo: 200, local: "Câmara 2" },
    { id: "p3", nome: "Tomate longa vida", un: "kg", ncm: "0702.00.00", custo: 3.6, venda: 4.8, saldo: 410, minimo: 150, local: "Câmara 1" },
    { id: "p4", nome: "Tomate cereja", un: "cx", ncm: "0702.00.00", custo: 12, venda: 18, saldo: 8, minimo: 12, local: "Câmara 1" },
    { id: "p5", nome: "Alface crespa", un: "un", ncm: "0705.19.00", custo: 1.4, venda: 2.2, saldo: 180, minimo: 80, local: "Salão" },
    { id: "p6", nome: "Batata asterix", un: "kg", ncm: "0701.90.00", custo: 2.2, venda: 3.1, saldo: 1200, minimo: 300, local: "Salão" },
    { id: "p7", nome: "Cebola", un: "kg", ncm: "0703.10.19", custo: 1.9, venda: 2.7, saldo: 540, minimo: 150, local: "Seco" },
    { id: "p8", nome: "Cenoura", un: "kg", ncm: "0706.10.00", custo: 1.7, venda: 2.4, saldo: 380, minimo: 100, local: "Câmara 1" },
    { id: "p9", nome: "Mamão formosa", un: "kg", ncm: "0807.20.00", custo: 2.5, venda: 3.6, saldo: 220, minimo: 80, local: "Salão" },
    { id: "p10", nome: "Laranja pera", un: "kg", ncm: "0805.10.00", custo: 1.5, venda: 2.1, saldo: 900, minimo: 200, local: "Salão" },
    { id: "p11", nome: "Limão taiti", un: "kg", ncm: "0805.50.00", custo: 1.8, venda: 2.8, saldo: 60, minimo: 80, local: "Salão" },
    { id: "p12", nome: "Repolho", un: "un", ncm: "0704.90.00", custo: 2.2, venda: 3.5, saldo: 140, minimo: 40, local: "Câmara 1" }
  ],
  notas: [
    {
      id: "n1", tipo: "entrada", numero: 1201, serie: "1", pessoaId: "f1", cfop: "1102",
      data: "2026-12-02", status: "conferida", estoqueAplicado: true, doca: "Doca 1",
      conferente: "LEIDIANE", obs: "Descarga da manhã, sem avaria.",
      itens: [
        { produtoId: "p1", qtd: 400, valor: 2.4 },
        { produtoId: "p2", qtd: 200, valor: 2.1 }
      ]
    },
    {
      id: "n2", tipo: "entrada", numero: 8841, serie: "1", pessoaId: "f2", cfop: "1102",
      data: "2026-12-02", status: "a_conferir", estoqueAplicado: false, doca: "Doca 1",
      conferente: "", obs: "Caminhão no pátio, aguardando doca.",
      itens: [{ produtoId: "p3", qtd: 180, valor: 3.6 }]
    },
    {
      id: "n3", tipo: "entrada", numero: 552, serie: "1", pessoaId: "f5", cfop: "1102",
      data: "2026-12-02", status: "a_conferir", estoqueAplicado: false, doca: "Doca 2",
      conferente: "", obs: "",
      itens: [
        { produtoId: "p5", qtd: 80, valor: 1.4 },
        { produtoId: "p12", qtd: 40, valor: 2.2 }
      ]
    },
    {
      id: "n8", tipo: "entrada", numero: 2190, serie: "1", pessoaId: "f4", cfop: "1102",
      data: "2026-12-02", status: "divergente", estoqueAplicado: false, doca: "Doca 3",
      conferente: "", obs: "Caixas de mamão amassadas. Separar antes de lançar.",
      itens: [
        { produtoId: "p9", qtd: 120, valor: 2.5 },
        { produtoId: "p11", qtd: 80, valor: 1.8 }
      ]
    },
    {
      id: "n6", tipo: "entrada", numero: 330, serie: "1", pessoaId: "f3", cfop: "1102",
      data: "2026-12-01", status: "conferida", estoqueAplicado: true, doca: "Salão",
      conferente: "LEIDIANE", obs: "",
      itens: [
        { produtoId: "p6", qtd: 800, valor: 2.2 },
        { produtoId: "p7", qtd: 300, valor: 1.9 }
      ]
    },
    {
      id: "n4", tipo: "saida", numero: 450, serie: "1", pessoaId: "c2", cfop: "5102",
      data: "2026-12-02", status: "faturada", estoqueAplicado: true, doca: "",
      conferente: "LEIDIANE", obs: "", pedidoId: "ped3",
      itens: [
        { produtoId: "p1", qtd: 80, valor: 3.4 },
        { produtoId: "p3", qtd: 40, valor: 4.8 },
        { produtoId: "p5", qtd: 30, valor: 2.2 }
      ]
    },
    {
      id: "n5", tipo: "saida", numero: 451, serie: "1", pessoaId: "c1", cfop: "5102",
      data: "2026-12-02", status: "rascunho", estoqueAplicado: false, doca: "",
      conferente: "", obs: "Aguardando o caminhão da tarde.",
      itens: [
        { produtoId: "p10", qtd: 100, valor: 2.1 },
        { produtoId: "p11", qtd: 40, valor: 2.8 }
      ]
    },
    {
      id: "n7", tipo: "saida", numero: 448, serie: "1", pessoaId: "c4", cfop: "5102",
      data: "2026-11-28", status: "cancelada", estoqueAplicado: false, doca: "",
      conferente: "", obs: "Pedido desfeito pelo cliente.",
      itens: [{ produtoId: "p8", qtd: 50, valor: 2.4 }]
    }
  ],
  pedidos: [
    {
      id: "ped1", numero: 310, clienteId: "c1", data: "2026-12-02", status: "aberto",
      itens: [
        { produtoId: "p6", qtd: 100, valor: 3.1 },
        { produtoId: "p7", qtd: 40, valor: 2.7 }
      ]
    },
    {
      id: "ped2", numero: 311, clienteId: "c5", data: "2026-12-02", status: "separado",
      itens: [
        { produtoId: "p9", qtd: 30, valor: 3.6 },
        { produtoId: "p1", qtd: 50, valor: 3.4 }
      ]
    },
    {
      id: "ped3", numero: 308, clienteId: "c2", data: "2026-12-02", status: "faturado", nfId: "n4",
      itens: [
        { produtoId: "p1", qtd: 80, valor: 3.4 },
        { produtoId: "p3", qtd: 40, valor: 4.8 },
        { produtoId: "p5", qtd: 30, valor: 2.2 }
      ]
    },
    {
      id: "ped4", numero: 312, clienteId: "c3", data: "2026-12-02", status: "aberto",
      itens: [
        { produtoId: "p5", qtd: 40, valor: 2.2 },
        { produtoId: "p4", qtd: 6, valor: 18 }
      ]
    }
  ],
  financeiro: [
    { id: "fin1", tipo: "pagar", pessoaId: "f1", nfId: "n1", vencimento: "2026-12-09", valor: 1380, status: "aberto", hist: "NF entrada 1201" },
    { id: "fin2", tipo: "receber", pessoaId: "c2", nfId: "n4", vencimento: "2026-12-09", valor: 530, status: "aberto", hist: "NF saída 450" },
    { id: "fin3", tipo: "pagar", pessoaId: "f3", nfId: "n6", vencimento: "2026-12-08", valor: 2330, status: "pago", hist: "NF entrada 330", parcela: "1/1", juros: 0, desconto: 0, valorPago: 2330, forma: "boleto", dataPagamento: "2026-12-01" },
    { id: "fin4", tipo: "receber", pessoaId: "c4", nfId: "n7", vencimento: "2026-12-05", valor: 120, status: "cancelado", hist: "NF saída 448", parcela: "1/1" },
    { id: "fin5", tipo: "receber", pessoaId: "c1", nfId: "", vencimento: "2026-11-20", valor: 860, status: "aberto", hist: "Pedido 305", parcela: "1/1" }
  ],
  veiculos: [
    { id: "v1", nome: "Caminhão 3/4", placa: "RJQ4A21", status: "em_rota", rota: "Teresópolis centro", motorista: "Carlos" },
    { id: "v2", nome: "HR", placa: "RJP2C18", status: "disponivel", rota: "Pátio", motorista: "—" },
    { id: "v3", nome: "Fiorino", placa: "RJL8B07", status: "manutencao", rota: "Oficina", motorista: "—" }
  ],
  agenda: [
    { id: "a1", hora: "08:00", titulo: "Descarga Sítio Boa Esperança", local: "Doca 1", feito: true },
    { id: "a2", hora: "10:30", titulo: "Entrega Hotel Serra Azul", local: "Rota serra", feito: false },
    { id: "a3", hora: "14:00", titulo: "Contagem da câmara fria", local: "Câmara 1", feito: false },
    { id: "a4", hora: "16:00", titulo: "Retorno do caminhão 3/4", local: "Pátio", feito: false }
  ],
  movs: [
    { id: "m1", data: "2026-12-02", tipo: "entrada", produtoId: "p1", qtd: 400, doc: "NF 1201", origem: "conferência" },
    { id: "m2", data: "2026-12-02", tipo: "entrada", produtoId: "p2", qtd: 200, doc: "NF 1201", origem: "conferência" },
    { id: "m3", data: "2026-12-02", tipo: "saida", produtoId: "p1", qtd: 80, doc: "NF 450", origem: "faturamento" },
    { id: "m4", data: "2026-12-02", tipo: "saida", produtoId: "p3", qtd: 40, doc: "NF 450", origem: "faturamento" },
    { id: "m5", data: "2026-12-02", tipo: "saida", produtoId: "p5", qtd: 30, doc: "NF 450", origem: "faturamento" },
    { id: "m6", data: "2026-12-01", tipo: "entrada", produtoId: "p6", qtd: 800, doc: "NF 330", origem: "conferência" },
    { id: "m7", data: "2026-12-01", tipo: "entrada", produtoId: "p7", qtd: 300, doc: "NF 330", origem: "conferência" }
  ]
};
