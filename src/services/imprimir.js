// Impressão de cupom não-fiscal. Abre uma janela com o cupom formatado
// para 58/80mm e dispara o diálogo de impressão do navegador.
// Funciona com qualquer impressora térmica via navegador, ou em PDF.

import { moeda, subtotalPedido, totalPedido, dataCurta, horaCurta } from '../utils/format.js'

export function imprimirCupom(pedido, estabelecimento = 'Comanda Fácil') {
  const linhasItens = pedido.itens
    .map((i) => {
      const total = moeda(i.preco * i.qtd)
      const obs = i.obs ? `\n    <div class="obs">obs: ${escapar(i.obs)}</div>` : ''
      return `<div class="item">
        <div class="item-nome">${i.qtd}x ${escapar(i.nome)}${obs}</div>
        <div class="item-valor">${total}</div>
      </div>`
    })
    .join('')

  const descontoLinha = pedido.desconto > 0
    ? `<div class="linha"><span>Desconto</span><span>− ${moeda(pedido.desconto)}</span></div>`
    : ''

  const pagamento = pedido.pagamento
    ? `<div class="linha"><span>Pagamento</span><span>${escapar(pedido.pagamento)}</span></div>`
    : ''

  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Cupom ${escapar(pedido.mesaNome)}</title>
<style>
  @page { margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Courier New', monospace; font-size: 13px; color: #000; padding: 8px 10px; width: 280px; }
  h1 { font-size: 16px; text-align: center; margin-bottom: 2px; }
  .sub { text-align: center; font-size: 11px; margin-bottom: 8px; }
  .div { border-top: 1px dashed #000; margin: 6px 0; }
  .meta { font-size: 11px; margin-bottom: 6px; }
  .item { display: flex; justify-content: space-between; gap: 6px; margin: 3px 0; }
  .item-nome { flex: 1; }
  .obs { font-size: 10px; font-style: italic; }
  .linha { display: flex; justify-content: space-between; font-size: 12px; margin: 2px 0; }
  .total { display: flex; justify-content: space-between; font-weight: bold; font-size: 15px; margin-top: 4px; }
  .rodape { text-align: center; font-size: 10px; margin-top: 10px; }
  .aviso { text-align: center; font-size: 9px; margin-top: 6px; }
</style></head>
<body>
  <h1>${escapar(estabelecimento)}</h1>
  <div class="sub">Cupom de consumo</div>
  <div class="div"></div>
  <div class="meta">
    <div>${escapar(pedido.mesaNome)}</div>
    <div>${dataCurta(pedido.fechadoEm || pedido.criadoEm)} ${horaCurta(pedido.fechadoEm || pedido.criadoEm)}</div>
  </div>
  <div class="div"></div>
  ${linhasItens}
  <div class="div"></div>
  <div class="linha"><span>Subtotal</span><span>${moeda(subtotalPedido(pedido))}</span></div>
  ${descontoLinha}
  <div class="total"><span>TOTAL</span><span>${moeda(totalPedido(pedido))}</span></div>
  ${pagamento}
  <div class="div"></div>
  <div class="rodape">Obrigado pela preferência!</div>
  <div class="aviso">*** Documento não fiscal ***</div>
</body></html>`

  const janela = window.open('', '_blank', 'width=320,height=600')
  if (!janela) {
    alert('Permita pop-ups para imprimir o cupom.')
    return
  }
  janela.document.write(html)
  janela.document.close()
  janela.focus()
  // Espera renderizar antes de chamar a impressão.
  setTimeout(() => {
    janela.print()
    // Não fechamos automaticamente: o usuário pode cancelar ou salvar em PDF.
  }, 250)
}

function escapar(txt) {
  return String(txt)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
