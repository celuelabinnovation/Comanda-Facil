// Dados fictícios usados na primeira execução (seed).
// São gravados no localStorage apenas se ainda não houver dados salvos.

export const seedProdutos = [
  { id: 'p1', nome: 'X-Salada', categoria: 'Lanches', preco: 22.0, ativo: true },
  { id: 'p2', nome: 'X-Bacon', categoria: 'Lanches', preco: 26.5, ativo: true },
  { id: 'p3', nome: 'Porção de Fritas', categoria: 'Porções', preco: 28.0, ativo: true },
  { id: 'p4', nome: 'Filé com Fritas', categoria: 'Pratos', preco: 49.9, ativo: true },
  { id: 'p5', nome: 'Marmita do Dia', categoria: 'Pratos', preco: 24.0, ativo: true },
  { id: 'p6', nome: 'Refrigerante Lata', categoria: 'Bebidas', preco: 7.0, ativo: true },
  { id: 'p7', nome: 'Suco Natural', categoria: 'Bebidas', preco: 10.0, ativo: true },
  { id: 'p8', nome: 'Cerveja Long Neck', categoria: 'Bebidas', preco: 12.0, ativo: true },
  { id: 'p9', nome: 'Água Mineral', categoria: 'Bebidas', preco: 4.0, ativo: true },
  { id: 'p10', nome: 'Pudim', categoria: 'Sobremesas', preco: 9.0, ativo: true },
  { id: 'p11', nome: 'Ovo Frito (adicional)', categoria: 'Adicionais', preco: 3.0, ativo: true },
  { id: 'p12', nome: 'Bacon (adicional)', categoria: 'Adicionais', preco: 5.0, ativo: true },
]

export const seedMesas = [
  { id: 'm1', nome: 'Mesa 1', ativo: true },
  { id: 'm2', nome: 'Mesa 2', ativo: true },
  { id: 'm3', nome: 'Mesa 3', ativo: true },
  { id: 'm4', nome: 'Mesa 4', ativo: true },
  { id: 'm5', nome: 'Balcão', ativo: true },
  { id: 'm6', nome: 'Viagem', ativo: true },
]

// Um pedido aberto de exemplo, para a demo já mostrar movimento.
export const seedPedidos = [
  {
    id: 'ped-demo-1',
    mesaId: 'm2',
    mesaNome: 'Mesa 2',
    status: 'em_preparo',
    criadoEm: new Date().toISOString(),
    itens: [
      { produtoId: 'p1', nome: 'X-Salada', preco: 22.0, qtd: 2, obs: 'sem cebola' },
      { produtoId: 'p6', nome: 'Refrigerante Lata', preco: 7.0, qtd: 2, obs: '' },
    ],
    desconto: 0,
    pagamento: null,
    fechadoEm: null,
  },
]
