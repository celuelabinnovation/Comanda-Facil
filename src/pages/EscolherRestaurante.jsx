import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { PERFIS } from '../data/perfis.js'

// Após o login na nuvem: escolhe o restaurante (ou cria o primeiro).
// O papel do usuário em cada restaurante define o que ele pode fazer.
export default function EscolherRestaurante() {
  const { restaurantes, selecionarRestaurante, criarRestaurante, sair } = useAuth()
  const [nome, setNome] = useState('')
  const [criando, setCriando] = useState(false)
  const [erro, setErro] = useState('')

  const criar = async () => {
    if (!nome.trim()) { setErro('Dê um nome ao restaurante.'); return }
    setCriando(true); setErro('')
    const r = await criarRestaurante(nome.trim())
    setCriando(false)
    if (!r.ok) setErro(r.erro)
  }

  return (
    <div className="login-tela">
      <div className="login-marca">
        <span style={{ fontSize: '2.2rem' }}>🏪</span>
        <h1>Seu restaurante</h1>
        <p>Escolha onde você vai trabalhar agora.</p>
      </div>

      {restaurantes.length > 0 && (
        <div className="login-perfis" style={{ marginBottom: 18 }}>
          {restaurantes.map((r) => {
            const perfil = PERFIS[r.papel] || {}
            return (
              <button
                key={r.id}
                className="perfil-card"
                style={{ borderColor: perfil.cor || 'var(--linha)' }}
                onClick={() => selecionarRestaurante(r)}
              >
                <span className="perfil-emoji">{perfil.emoji || '🏪'}</span>
                <span className="perfil-nome">{r.nome}</span>
                <span className="perfil-desc">
                  Você é {perfil.nome || r.papel}
                  {r.plano === 'pro' ? ' · plano Pro' : ''}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <strong>{restaurantes.length ? 'Ou crie outro' : 'Criar seu restaurante'}</strong>
        <input
          className="input" value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="ex.: Lanchonete do Zé"
        />
        {erro && <p className="login-erro" role="alert">{erro}</p>}
        <button className="btn bloco" onClick={criar} disabled={criando}>
          {criando ? 'Criando…' : 'Criar e começar'}
        </button>
      </div>

      <button className="btn secundario bloco" style={{ marginTop: 18 }} onClick={sair}>
        Sair da conta
      </button>
    </div>
  )
}
