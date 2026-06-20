import { useComanda } from '../hooks/useComanda.jsx'
import { moeda, totalPedido, ehHoje } from '../utils/format.js'

// Painel inicial: visão rápida do dia.
export default function Painel() {
  const { pedidos, mesas } = useComanda()

  const fechadosHoje = pedidos.filter((p) => p.status === 'fechado' && p.fechadoEm && ehHoje(p.fechadoEm))
  const abertos = pedidos.filter((p) => p.status !== 'fechado')

  const totalDia = fechadosHoje.reduce((acc, p) => acc + totalPedido(p), 0)
  const qtdPedidos = fechadosHoje.length
  const mesasOcupadas = new Set(abertos.map((p) => p.mesaId)).size
  const itensEmAberto = abertos.reduce((acc, p) => acc + p.itens.reduce((s, i) => s + i.qtd, 0), 0)

  // Agrupa formas de pagamento do dia.
  const porPagamento = fechadosHoje.reduce((acc, p) => {
    const k = p.pagamento || 'Outro'
    acc[k] = (acc[k] || 0) + totalPedido(p)
    return acc
  }, {})

  return (
    <div>
      <h2 className="titulo-pagina">Painel do dia</h2>
      <p className="subtitulo">Resumo de hoje. Atualiza sozinho conforme você trabalha.</p>

      <div className="indicadores">
        <div className="indicador dinheiro">
          <div className="rotulo">Recebido hoje</div>
          <div className="valor">{moeda(totalDia)}</div>
        </div>
        <div className="indicador">
          <div className="rotulo">Contas fechadas</div>
          <div className="valor">{qtdPedidos}</div>
        </div>
        <div className="indicador alerta">
          <div className="rotulo">Mesas ocupadas</div>
          <div className="valor">{mesasOcupadas}/{mesas.length}</div>
        </div>
        <div className="indicador alerta">
          <div className="rotulo">Itens em aberto</div>
          <div className="valor">{itensEmAberto}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <strong>Recebido por forma de pagamento</strong>
        {Object.keys(porPagamento).length === 0 ? (
          <p className="subtitulo" style={{ marginTop: 8, marginBottom: 0 }}>Nenhuma conta fechada ainda hoje.</p>
        ) : (
          <div style={{ marginTop: 10 }}>
            {Object.entries(porPagamento).map(([forma, v]) => (
              <div key={forma} className="item-linha">
                <span className="info nome">{forma}</span>
                <strong>{moeda(v)}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <strong>Comandas abertas agora</strong>
        {abertos.length === 0 ? (
          <p className="subtitulo" style={{ marginTop: 8, marginBottom: 0 }}>Tudo livre. Nenhuma mesa aberta.</p>
        ) : (
          <div style={{ marginTop: 10 }}>
            {abertos.map((p) => (
              <div key={p.id} className="item-linha">
                <span className="info nome">{p.mesaNome}</span>
                <span style={{ color: 'var(--tinta-suave)', fontSize: '0.85rem' }}>
                  {p.itens.reduce((s, i) => s + i.qtd, 0)} itens
                </span>
                <strong>{moeda(totalPedido(p))}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
