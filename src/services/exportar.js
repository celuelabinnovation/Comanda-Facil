// Gera e baixa um arquivo CSV com os pedidos fechados do dia.

import { totalPedido, dataCurta, horaCurta } from '../utils/format.js'

export function exportarVendasCSV(pedidos) {
  const fechados = pedidos.filter((p) => p.status === 'fechado' && p.fechadoEm)

  const cabecalho = ['Data', 'Hora', 'Mesa', 'Itens', 'Desconto', 'Total', 'Pagamento']
  const linhas = fechados.map((p) => {
    const itens = p.itens.map((i) => `${i.qtd}x ${i.nome}`).join(' | ')
    return [
      dataCurta(p.fechadoEm),
      horaCurta(p.fechadoEm),
      p.mesaNome,
      itens,
      (p.desconto || 0).toFixed(2),
      totalPedido(p).toFixed(2),
      p.pagamento || '',
    ]
  })

  // Escapa aspas e envolve cada campo, separando por ponto e vírgula (padrão BR).
  const escapar = (c) => `"${String(c).replace(/"/g, '""')}"`
  const csv = [cabecalho, ...linhas].map((l) => l.map(escapar).join(';')).join('\n')

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `vendas-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
