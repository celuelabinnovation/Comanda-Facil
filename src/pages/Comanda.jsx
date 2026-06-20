import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useComanda } from '../hooks/useComanda.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import { imprimirCupom } from '../services/imprimir.js'
import { moeda, subtotalPedido, totalPedido } from '../utils/format.js'
import Modal from '../components/Modal.jsx'
import StatusTag from '../components/StatusTag.jsx'
import Toast from '../components/Toast.jsx'

const FORMAS = ['Dinheiro', 'Pix', 'Cartão Débito', 'Cartão Crédito']

// Tela principal de operação: o atendente lança itens e o caixa fecha a conta.
export default function Comanda() {
  const { id } = useParams()
  const navegar = useNavigate()
  const {
    pedidos, produtos,
    adicionarItem, alterarQtdItem,
    aplicarDesconto, fecharConta, cancelarComanda,
  } = useComanda()

  const pedido = pedidos.find((p) => p.id === id)
  const { pode } = useAuth()

  const [catAtiva, setCatAtiva] = useState('Todos')
  const [modalAddItem, setModalAddItem] = useState(false)
  const [modalPagar, setModalPagar] = useState(false)
  const [obs, setObs] = useState('')
  const [produtoSel, setProdutoSel] = useState(null)
  const [forma, setForma] = useState('')
  const [descontoTxt, setDescontoTxt] = useState('')
  const [toast, setToast] = useState(null)

  const categorias = useMemo(
    () => ['Todos', ...Array.from(new Set(produtos.filter((p) => p.ativo).map((p) => p.categoria)))],
    [produtos]
  )
  const produtosFiltrados = produtos.filter(
    (p) => p.ativo && (catAtiva === 'Todos' || p.categoria === catAtiva)
  )

  if (!pedido) {
    return (
      <div className="vazio">
        <span className="emoji">🔍</span>
        Comanda não encontrada.
        <div style={{ marginTop: 16 }}>
          <button className="btn" onClick={() => navegar('/mesas')}>Voltar às mesas</button>
        </div>
      </div>
    )
  }

  const fechada = pedido.status === 'fechado'

  const escolherProduto = (p) => {
    if (p.categoria === 'Adicionais' || p.categoria === 'Lanches' || p.categoria === 'Pratos') {
      setProdutoSel(p)
      setObs('')
      setModalAddItem(true)
    } else {
      adicionarItem(pedido.id, p, 1, '')
      setToast({ msg: `${p.nome} adicionado`, tipo: 'ok' })
    }
  }

  const confirmarItemComObs = () => {
    adicionarItem(pedido.id, produtoSel, 1, obs.trim())
    setModalAddItem(false)
    setToast({ msg: `${produtoSel.nome} adicionado`, tipo: 'ok' })
  }

  const confirmarPagamento = () => {
    const desc = parseFloat(descontoTxt.replace(',', '.')) || 0
    if (desc) aplicarDesconto(pedido.id, desc)
    const r = fecharConta(pedido.id, forma)
    if (!r.ok) {
      setToast({ msg: r.erro, tipo: 'erro' })
      return
    }
    setModalPagar(false)
    setToast({ msg: 'Conta fechada!', tipo: 'ok' })
    setTimeout(() => navegar('/mesas'), 700)
  }

  const cancelar = () => {
    if (confirm('Cancelar esta comanda e apagar os itens?')) {
      cancelarComanda(pedido.id)
      navegar('/mesas')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <button className="btn secundario pequeno" onClick={() => navegar('/mesas')}>← Mesas</button>
        <h2 className="titulo-pagina" style={{ margin: 0 }}>{pedido.mesaNome}</h2>
        <span style={{ marginLeft: 'auto' }}><StatusTag status={pedido.status} /></span>
      </div>
      <p className="subtitulo">Lance os itens e envie para a cozinha.</p>

      {/* Lista de itens já lançados */}
      <div className="card" style={{ marginBottom: 16 }}>
        {pedido.itens.length === 0 ? (
          <p className="subtitulo" style={{ margin: 0 }}>Nenhum item ainda. Toque em "Adicionar item".</p>
        ) : (
          pedido.itens.map((item, idx) => (
            <div key={idx} className="item-linha">
              <div className="info">
                <div className="nome">{item.nome}</div>
                {item.obs && <div className="obs">obs: {item.obs}</div>}
                <div style={{ fontSize: '0.82rem', color: 'var(--tinta-suave)' }}>{moeda(item.preco)} cada</div>
              </div>
              {!fechada ? (
                <div className="contador">
                  <button onClick={() => alterarQtdItem(pedido.id, idx, -1)} aria-label="diminuir">−</button>
                  <span>{item.qtd}</span>
                  <button onClick={() => alterarQtdItem(pedido.id, idx, +1)} aria-label="aumentar">+</button>
                </div>
              ) : (
                <span style={{ fontWeight: 700 }}>{item.qtd}x</span>
              )}
              <strong style={{ minWidth: 70, textAlign: 'right' }}>{moeda(item.preco * item.qtd)}</strong>
            </div>
          ))
        )}

        <div className="comanda-total">
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--tinta-suave)' }}>
              Subtotal {moeda(subtotalPedido(pedido))}
              {pedido.desconto > 0 && <> · desconto −{moeda(pedido.desconto)}</>}
            </div>
            <strong>Total</strong>
          </div>
          <span className="valor">{moeda(totalPedido(pedido))}</span>
        </div>
      </div>

      {/* Ações */}
      {!fechada && (
        <>
          <button className="btn bloco" onClick={() => setModalAddItem(true)} style={{ marginBottom: 10 }}>
            ＋ Adicionar item
          </button>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            {pode('fechar_conta') ? (
              <button
                className="btn mostarda"
                style={{ flex: 1, minWidth: 140 }}
                disabled={pedido.itens.length === 0}
                onClick={() => { setForma(''); setDescontoTxt(''); setModalPagar(true) }}
              >
                💵 Fechar conta
              </button>
            ) : (
              <div className="aviso-perfil" style={{ flex: 1, minWidth: 140 }}>
                Só o caixa fecha a conta.
              </div>
            )}
            <button
              className="btn secundario"
              disabled={pedido.itens.length === 0}
              onClick={() => imprimirCupom(pedido)}
            >
              🖨️ Cupom
            </button>
            <button className="btn perigo" onClick={cancelar}>Cancelar</button>
          </div>
        </>
      )}

      {fechada && (
        <div className="card" style={{ textAlign: 'center' }}>
          <strong>Conta paga em {pedido.pagamento}</strong>
          <div style={{ marginTop: 10, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn secundario" onClick={() => imprimirCupom(pedido)}>🖨️ Imprimir cupom</button>
            <button className="btn" onClick={() => navegar('/mesas')}>Voltar às mesas</button>
          </div>
        </div>
      )}

      {/* Modal: adicionar item */}
      <Modal titulo="Adicionar item" aberto={modalAddItem} aoFechar={() => { setModalAddItem(false); setProdutoSel(null) }}>
        {!produtoSel ? (
          <>
            <div className="pilulas">
              {categorias.map((c) => (
                <button key={c} className={`pilula ${catAtiva === c ? 'ativa' : ''}`} onClick={() => setCatAtiva(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="grade">
              {produtosFiltrados.map((p) => (
                <button key={p.id} className="mesa-btn" onClick={() => escolherProduto(p)}>
                  <span className="nome" style={{ fontSize: '0.95rem' }}>{p.nome}</span>
                  <span className="info">{moeda(p.preco)}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p style={{ marginBottom: 12 }}>
              <strong>{produtoSel.nome}</strong> — {moeda(produtoSel.preco)}
            </p>
            <div className="campo">
              <label htmlFor="obs">Observação (opcional)</label>
              <input
                id="obs" className="input" value={obs}
                onChange={(e) => setObs(e.target.value)}
                placeholder="ex.: sem cebola, ponto da carne…"
              />
            </div>
            <button className="btn bloco" onClick={confirmarItemComObs}>Adicionar à comanda</button>
            <button className="btn secundario bloco" style={{ marginTop: 8 }} onClick={() => setProdutoSel(null)}>
              ← Voltar ao cardápio
            </button>
          </>
        )}
      </Modal>

      {/* Modal: pagamento */}
      <Modal titulo="Fechar conta" aberto={modalPagar} aoFechar={() => setModalPagar(false)}>
        <div className="comanda-total" style={{ borderTop: 'none', marginTop: 0, paddingTop: 0 }}>
          <strong>Subtotal</strong>
          <span>{moeda(subtotalPedido(pedido))}</span>
        </div>
        <div className="campo" style={{ marginTop: 12 }}>
          <label htmlFor="desc">Desconto em R$ (opcional)</label>
          <input
            id="desc" className="input" inputMode="decimal" value={descontoTxt}
            onChange={(e) => setDescontoTxt(e.target.value)} placeholder="0,00"
          />
        </div>
        <div className="campo">
          <label>Forma de pagamento</label>
          <div className="grade">
            {FORMAS.map((f) => (
              <button
                key={f}
                className={`mesa-btn ${forma === f ? 'ocupada' : ''}`}
                style={{ minHeight: 60 }}
                onClick={() => setForma(f)}
              >
                <span className="nome" style={{ fontSize: '0.95rem' }}>{f}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="comanda-total">
          <strong>Total a pagar</strong>
          <span className="valor">
            {moeda(Math.max(0, subtotalPedido(pedido) - (parseFloat(descontoTxt.replace(',', '.')) || 0)))}
          </span>
        </div>
        <button className="btn bloco mostarda" style={{ marginTop: 14 }} onClick={confirmarPagamento}>
          Confirmar pagamento
        </button>
      </Modal>

      <Toast mensagem={toast?.msg} tipo={toast?.tipo} aoFechar={() => setToast(null)} />
    </div>
  )
}
