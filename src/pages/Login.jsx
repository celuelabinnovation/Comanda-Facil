import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import { listaPerfis } from '../data/perfis.js'

// Tela de entrada: escolhe o perfil e digita o PIN em teclado grande.
export default function Login() {
  const { entrarLocal } = useAuth()
  const navegar = useNavigate()
  const [perfilSel, setPerfilSel] = useState(null)
  const [pin, setPin] = useState('')
  const [erro, setErro] = useState('')

  const digitar = (n) => {
    setErro('')
    setPin((p) => (p.length < 4 ? p + n : p))
  }
  const apagar = () => { setErro(''); setPin((p) => p.slice(0, -1)) }

  const confirmar = () => {
    const r = entrarLocal(perfilSel.id, pin)
    if (!r.ok) {
      setErro(r.erro)
      setPin('')
      return
    }
    navegar(perfilSel.rotaInicial)
  }

  // Tela 1: escolha do perfil.
  if (!perfilSel) {
    return (
      <div className="login-tela">
        <div className="login-marca">
          <span style={{ fontSize: '2.6rem' }}>🍔</span>
          <h1>Comanda Fácil</h1>
          <p>Quem está usando agora?</p>
        </div>
        <div className="login-perfis">
          {listaPerfis.map((p) => (
            <button
              key={p.id}
              className="perfil-card"
              style={{ borderColor: p.cor }}
              onClick={() => { setPerfilSel(p); setPin(''); setErro('') }}
            >
              <span className="perfil-emoji">{p.emoji}</span>
              <span className="perfil-nome" style={{ color: p.cor }}>{p.nome}</span>
              <span className="perfil-desc">{p.descricao}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Tela 2: PIN.
  return (
    <div className="login-tela">
      <div className="login-marca">
        <span style={{ fontSize: '2.2rem' }}>{perfilSel.emoji}</span>
        <h1 style={{ color: perfilSel.cor }}>{perfilSel.nome}</h1>
        <p>Digite o PIN de acesso</p>
      </div>

      <div className="pin-mostrador" aria-label="PIN digitado">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`pin-ponto ${pin.length > i ? 'cheio' : ''}`} />
        ))}
      </div>

      {erro && <p className="login-erro" role="alert">{erro}</p>}

      <div className="teclado">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} className="tecla" onClick={() => digitar(String(n))}>{n}</button>
        ))}
        <button className="tecla apagar" onClick={apagar} aria-label="apagar">←</button>
        <button className="tecla" onClick={() => digitar('0')}>0</button>
        <button
          className="tecla ok"
          onClick={confirmar}
          disabled={pin.length < 4}
          aria-label="confirmar"
        >✓</button>
      </div>

      <button className="btn secundario bloco" style={{ marginTop: 18 }} onClick={() => { setPerfilSel(null); setPin(''); setErro('') }}>
        ← Trocar perfil
      </button>
    </div>
  )
}
