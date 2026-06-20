import { useNavigate } from 'react-router-dom'
import { useComanda } from '../hooks/useComanda.jsx'
import { moeda, totalPedido } from '../utils/format.js'

// Tela de seleção de mesa. Mostra ocupação e valor em aberto.
export default function Mesas() {
  const { mesas, pedidoAbertoDaMesa, abrirOuObterComanda } = useComanda()
  const navegar = useNavigate()

  const abrir = async (mesa) => {
    const pedido = await abrirOuObterComanda(mesa)
    navegar(`/comanda/${pedido.id}`)
  }

  const mesasAtivas = mesas.filter((m) => m.ativo)

  return (
    <div>
      <h2 className="titulo-pagina">Mesas</h2>
      <p className="subtitulo">Toque numa mesa para lançar ou ver o pedido.</p>

      {mesasAtivas.length === 0 ? (
        <div className="vazio">
          <span className="emoji">🪑</span>
          Nenhuma mesa cadastrada. Vá em Config para adicionar.
        </div>
      ) : (
        <div className="grade">
          {mesasAtivas.map((m) => {
            const aberta = pedidoAbertoDaMesa(m.id)
            const qtd = aberta ? aberta.itens.reduce((s, i) => s + i.qtd, 0) : 0
            return (
              <button
                key={m.id}
                className={`mesa-btn ${aberta ? 'ocupada' : ''}`}
                onClick={() => abrir(m)}
              >
                <span className="nome">{m.nome}</span>
                {aberta ? (
                  <span className="info">{qtd} itens · {moeda(totalPedido(aberta))}</span>
                ) : (
                  <span className="info">livre</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
