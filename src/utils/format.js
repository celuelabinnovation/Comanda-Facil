// Funções utilitárias puras, sem dependências externas.

export const moeda = (v) =>
  (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const novoId = (prefixo = 'id') =>
  `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export const horaCurta = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export const dataCurta = (iso) =>
  new Date(iso).toLocaleDateString('pt-BR')

export const ehHoje = (iso) => {
  const d = new Date(iso)
  const h = new Date()
  return (
    d.getDate() === h.getDate() &&
    d.getMonth() === h.getMonth() &&
    d.getFullYear() === h.getFullYear()
  )
}

// Soma os itens de um pedido (sem desconto).
export const subtotalPedido = (pedido) =>
  (pedido?.itens || []).reduce((acc, i) => acc + i.preco * i.qtd, 0)

// Total final já com desconto aplicado, nunca negativo.
export const totalPedido = (pedido) =>
  Math.max(0, subtotalPedido(pedido) - (pedido?.desconto || 0))

export const STATUS = {
  recebido: { rotulo: 'Recebido', cor: 'azul' },
  em_preparo: { rotulo: 'Em preparo', cor: 'laranja' },
  pronto: { rotulo: 'Pronto', cor: 'verde' },
  fechado: { rotulo: 'Fechado', cor: 'cinza' },
}
