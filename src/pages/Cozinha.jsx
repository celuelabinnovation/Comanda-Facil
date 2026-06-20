import { useComanda } from '../hooks/useComanda.jsx'
import { horaCurta } from '../utils/format.js'
import StatusTag from '../components/StatusTag.jsx'

// Tela da cozinha (KDS simples): pedidos por ordem de chegada.
export default function Cozinha() {
  const { pedidos, mudarStatus } = useComanda()

  // Apenas comandas abertas com itens, mais antigas primeiro.
  const fila = pedidos
    .filter((p) => p.status !== 'fechado' && p.itens.length > 0)
    .sort((a, b) => new Date(a.criadoEm) - new Date(b.criadoEm))

  const proximo = { recebido: 'em_preparo', em_preparo: 'pronto' }
  const rotuloBotao = { recebido: 'Iniciar preparo', em_preparo: 'Marcar pronto' }

  return (
    <div>
      <h2 className="titulo-pagina">Cozinha</h2>
      <p className="subtitulo">Pedidos na ordem em que chegaram. Toque para avançar o status.</p>

      {fila.length === 0 ? (
        <div className="vazio">
          <span className="emoji">🍳</span>
          Nenhum pedido na fila. Tudo em dia!
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {fila.map((p, i) => (
            <div key={p.id} className="card" style={{ borderLeft: '6px solid var(--mostarda)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontFamily: 'var(--fonte-display)', fontSize: '1.1rem' }}>
                  #{i + 1} · {p.mesaNome}
                </span>
                <span style={{ marginLeft: 'auto', fontSize: '0.82rem', color: 'var(--tinta-suave)' }}>
                  {horaCurta(p.criadoEm)}
                </span>
                <StatusTag status={p.status} />
              </div>

              <ul style={{ listStyle: 'none', marginBottom: 12 }}>
                {p.itens.map((item, idx) => (
                  <li key={idx} style={{ padding: '4px 0', borderBottom: '1px dashed var(--linha)' }}>
                    <strong>{item.qtd}x</strong> {item.nome}
                    {item.obs && <span className="obs"> — {item.obs}</span>}
                  </li>
                ))}
              </ul>

              {proximo[p.status] && (
                <button
                  className={`btn bloco ${p.status === 'em_preparo' ? '' : 'mostarda'}`}
                  onClick={() => mudarStatus(p.id, proximo[p.status])}
                >
                  {rotuloBotao[p.status]}
                </button>
              )}
              {p.status === 'pronto' && (
                <p style={{ textAlign: 'center', color: 'var(--verde)', fontWeight: 700 }}>
                  ✓ Pronto para servir
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
