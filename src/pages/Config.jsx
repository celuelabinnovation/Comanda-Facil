import { useState } from 'react'
import { useComanda } from '../hooks/useComanda.jsx'
import { db } from '../services/storage.js'
import { auth } from '../services/auth.js'
import { listaPerfis } from '../data/perfis.js'
import { exportarVendasCSV } from '../services/exportar.js'
import { moeda } from '../utils/format.js'
import Modal from '../components/Modal.jsx'
import Toast from '../components/Toast.jsx'

const CATEGORIAS = ['Lanches', 'Pratos', 'Porções', 'Bebidas', 'Sobremesas', 'Adicionais']

// Configurações: cardápio, mesas, exportação e reset.
export default function Config() {
  const {
    produtos, mesas,
    salvarProduto, removerProduto,
    salvarMesa, removerMesa, pedidos,
  } = useComanda()

  const [aba, setAba] = useState('produtos')
  const [modalProd, setModalProd] = useState(false)
  const [modalMesa, setModalMesa] = useState(false)
  const [editProd, setEditProd] = useState(null)
  const [editMesa, setEditMesa] = useState(null)
  const [toast, setToast] = useState(null)
  const [pins, setPins] = useState(auth.pins())

  // ---- formulário de produto ----
  const [pNome, setPNome] = useState('')
  const [pCat, setPCat] = useState('Lanches')
  const [pPreco, setPPreco] = useState('')

  const abrirProd = (prod) => {
    setEditProd(prod || null)
    setPNome(prod?.nome || '')
    setPCat(prod?.categoria || 'Lanches')
    setPPreco(prod ? String(prod.preco).replace('.', ',') : '')
    setModalProd(true)
  }
  const salvarProd = () => {
    const preco = parseFloat(String(pPreco).replace(',', '.'))
    if (!pNome.trim() || isNaN(preco) || preco < 0) {
      setToast({ msg: 'Informe nome e preço válidos.', tipo: 'erro' })
      return
    }
    salvarProduto({ id: editProd?.id, nome: pNome.trim(), categoria: pCat, preco })
    setModalProd(false)
    setToast({ msg: 'Produto salvo.', tipo: 'ok' })
  }

  // ---- formulário de mesa ----
  const [mNome, setMNome] = useState('')
  const abrirMesa = (mesa) => {
    setEditMesa(mesa || null)
    setMNome(mesa?.nome || '')
    setModalMesa(true)
  }
  const salvarM = () => {
    if (!mNome.trim()) {
      setToast({ msg: 'Informe o nome da mesa.', tipo: 'erro' })
      return
    }
    salvarMesa({ id: editMesa?.id, nome: mNome.trim() })
    setModalMesa(false)
    setToast({ msg: 'Mesa salva.', tipo: 'ok' })
  }

  const exportar = () => {
    const temFechado = pedidos.some((p) => p.status === 'fechado')
    if (!temFechado) {
      setToast({ msg: 'Ainda não há vendas fechadas para exportar.', tipo: 'erro' })
      return
    }
    exportarVendasCSV(pedidos)
  }

  const resetar = () => {
    if (confirm('Apagar TODOS os dados e recarregar os exemplos? Esta ação não pode ser desfeita.')) {
      db.limparTudo()
      location.reload()
    }
  }

  const salvarPin = (perfilId, valor) => {
    const limpo = valor.replace(/\D/g, '').slice(0, 4)
    setPins((atual) => ({ ...atual, [perfilId]: limpo }))
  }
  const aplicarPins = () => {
    const incompleto = Object.values(pins).some((p) => p.length !== 4)
    if (incompleto) {
      setToast({ msg: 'Todos os PINs devem ter 4 dígitos.', tipo: 'erro' })
      return
    }
    auth.salvarPins(pins)
    setToast({ msg: 'PINs atualizados.', tipo: 'ok' })
  }

  return (
    <div>
      <h2 className="titulo-pagina">Configurações</h2>
      <p className="subtitulo">Cardápio, mesas e dados do sistema.</p>

      <div className="pilulas">
        {['produtos', 'mesas', 'acessos', 'dados'].map((a) => (
          <button key={a} className={`pilula ${aba === a ? 'ativa' : ''}`} onClick={() => setAba(a)}>
            {a === 'produtos' ? 'Cardápio' : a === 'mesas' ? 'Mesas' : a === 'acessos' ? 'Acessos' : 'Dados'}
          </button>
        ))}
      </div>

      {aba === 'produtos' && (
        <>
          <button className="btn bloco" onClick={() => abrirProd(null)} style={{ marginBottom: 12 }}>
            ＋ Novo produto
          </button>
          <div className="card">
            {produtos.map((p) => (
              <div key={p.id} className="item-linha">
                <div className="info">
                  <div className="nome">{p.nome}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--tinta-suave)' }}>{p.categoria} · {moeda(p.preco)}</div>
                </div>
                <button className="btn secundario pequeno" onClick={() => abrirProd(p)}>Editar</button>
                <button className="btn perigo pequeno" onClick={() => removerProduto(p.id)}>Excluir</button>
              </div>
            ))}
          </div>
        </>
      )}

      {aba === 'mesas' && (
        <>
          <button className="btn bloco" onClick={() => abrirMesa(null)} style={{ marginBottom: 12 }}>
            ＋ Nova mesa
          </button>
          <div className="card">
            {mesas.map((m) => (
              <div key={m.id} className="item-linha">
                <div className="info nome">{m.nome}</div>
                <button className="btn secundario pequeno" onClick={() => abrirMesa(m)}>Editar</button>
                <button className="btn perigo pequeno" onClick={() => removerMesa(m.id)}>Excluir</button>
              </div>
            ))}
          </div>
        </>
      )}

      {aba === 'acessos' && (
        <div className="card" style={{ display: 'grid', gap: 14 }}>
          <div>
            <strong>PINs de acesso</strong>
            <p className="subtitulo" style={{ margin: '4px 0 0' }}>
              Defina o PIN de 4 dígitos de cada perfil. Compartilhe apenas com a pessoa certa.
            </p>
          </div>
          {listaPerfis.map((perfil) => (
            <div key={perfil.id} className="campo" style={{ margin: 0 }}>
              <label>{perfil.emoji} {perfil.nome}</label>
              <input
                className="input"
                inputMode="numeric"
                value={pins[perfil.id] || ''}
                onChange={(e) => salvarPin(perfil.id, e.target.value)}
                placeholder="0000"
                maxLength={4}
              />
            </div>
          ))}
          <button className="btn bloco" onClick={aplicarPins}>Salvar PINs</button>
          <p className="subtitulo" style={{ margin: 0, fontSize: '0.8rem' }}>
            ⚠️ Nesta versão o PIN fica guardado no aparelho — é um controle operacional, não uma
            barreira de segurança. Proteção real (servidor) chega na Fase 3.
          </p>
        </div>
      )}

      {aba === 'dados' && (
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div>
            <strong>Exportar vendas</strong>
            <p className="subtitulo" style={{ margin: '4px 0 8px' }}>Baixa um CSV com as contas fechadas (abre no Excel).</p>
            <button className="btn bloco" onClick={exportar}>⬇️ Exportar CSV</button>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--linha)' }} />
          <div>
            <strong>Reiniciar sistema</strong>
            <p className="subtitulo" style={{ margin: '4px 0 8px' }}>Apaga tudo e recarrega os dados de exemplo.</p>
            <button className="btn bloco perigo" onClick={resetar}>🗑️ Apagar todos os dados</button>
          </div>
        </div>
      )}

      {/* Modal produto */}
      <Modal titulo={editProd ? 'Editar produto' : 'Novo produto'} aberto={modalProd} aoFechar={() => setModalProd(false)}>
        <div className="campo">
          <label>Nome</label>
          <input className="input" value={pNome} onChange={(e) => setPNome(e.target.value)} placeholder="ex.: X-Tudo" />
        </div>
        <div className="campo">
          <label>Categoria</label>
          <select className="input" value={pCat} onChange={(e) => setPCat(e.target.value)}>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="campo">
          <label>Preço (R$)</label>
          <input className="input" inputMode="decimal" value={pPreco} onChange={(e) => setPPreco(e.target.value)} placeholder="0,00" />
        </div>
        <button className="btn bloco" onClick={salvarProd}>Salvar produto</button>
      </Modal>

      {/* Modal mesa */}
      <Modal titulo={editMesa ? 'Editar mesa' : 'Nova mesa'} aberto={modalMesa} aoFechar={() => setModalMesa(false)}>
        <div className="campo">
          <label>Nome da mesa</label>
          <input className="input" value={mNome} onChange={(e) => setMNome(e.target.value)} placeholder="ex.: Mesa 7 ou Balcão" />
        </div>
        <button className="btn bloco" onClick={salvarM}>Salvar mesa</button>
      </Modal>

      <Toast mensagem={toast?.msg} tipo={toast?.tipo} aoFechar={() => setToast(null)} />
    </div>
  )
}
