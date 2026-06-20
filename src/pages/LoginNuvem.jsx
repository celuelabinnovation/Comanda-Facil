import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'

// Login real (modo nuvem): e-mail e senha via Supabase. Permite criar conta.
export default function LoginNuvem() {
  const { entrarNuvem, cadastrarNuvem } = useAuth()
  const [modo, setModo] = useState('entrar') // 'entrar' | 'cadastrar'
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [carregando, setCarregando] = useState(false)

  const enviar = async () => {
    setErro(''); setAviso(''); setCarregando(true)
    try {
      if (modo === 'cadastrar') {
        const r = await cadastrarNuvem(email.trim(), senha)
        if (!r.ok) { setErro(r.erro); return }
        setAviso('Conta criada! Confirme o e-mail (se exigido) e entre.')
        setModo('entrar')
      } else {
        const r = await entrarNuvem(email.trim(), senha)
        if (!r.ok) { setErro(r.erro); return }
        // Sucesso: o AuthProvider assume daqui (escolha de restaurante).
      }
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="login-tela">
      <div className="login-marca">
        <span style={{ fontSize: '2.6rem' }}>🍔</span>
        <h1>Comanda Fácil</h1>
        <p>{modo === 'entrar' ? 'Entre na sua conta' : 'Criar uma conta'}</p>
      </div>

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="campo" style={{ margin: 0 }}>
          <label>E-mail</label>
          <input
            className="input" type="email" autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@restaurante.com"
          />
        </div>
        <div className="campo" style={{ margin: 0 }}>
          <label>Senha</label>
          <input
            className="input" type="password" autoComplete="current-password"
            value={senha} onChange={(e) => setSenha(e.target.value)}
            placeholder="ao menos 6 caracteres"
            onKeyDown={(e) => e.key === 'Enter' && enviar()}
          />
        </div>

        {erro && <p className="login-erro" role="alert">{erro}</p>}
        {aviso && <p style={{ color: 'var(--verde)', fontWeight: 700, textAlign: 'center' }}>{aviso}</p>}

        <button className="btn bloco" onClick={enviar} disabled={carregando || !email || senha.length < 6}>
          {carregando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
        </button>

        <button
          className="btn fantasma bloco"
          onClick={() => { setModo(modo === 'entrar' ? 'cadastrar' : 'entrar'); setErro(''); setAviso('') }}
        >
          {modo === 'entrar' ? 'Não tenho conta — criar' : 'Já tenho conta — entrar'}
        </button>
      </div>
    </div>
  )
}
