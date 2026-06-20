import { Routes, Route, useLocation } from 'react-router-dom'
import { ComandaProvider, useComanda } from './hooks/useComanda.jsx'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import RotaProtegida from './components/RotaProtegida.jsx'
import NavBar from './components/NavBar.jsx'
import Login from './pages/Login.jsx'
import LoginNuvem from './pages/LoginNuvem.jsx'
import EscolherRestaurante from './pages/EscolherRestaurante.jsx'
import Painel from './pages/Painel.jsx'
import Mesas from './pages/Mesas.jsx'
import Comanda from './pages/Comanda.jsx'
import Cozinha from './pages/Cozinha.jsx'
import Config from './pages/Config.jsx'
import Assinatura from './pages/Assinatura.jsx'
import { MODO, SAAS_ATIVO } from './config.js'

// Casca interna: já temos sessão e (na nuvem) restaurante. Renderiza o app.
function CascaApp() {
  const { pronto } = useComanda()
  const { perfil, sair, restauranteAtual, modo } = useAuth()

  if (!pronto) {
    return <div className="vazio" style={{ paddingTop: 80 }}><span className="emoji">🍔</span>Carregando…</div>
  }

  return (
    <div className="app">
      <header className="topo">
        <span style={{ fontSize: '1.4rem' }}>🍔</span>
        <h1>Comanda Fácil</h1>
        {modo === 'cloud' && restauranteAtual && (
          <span className="topo-rest">{restauranteAtual.nome}</span>
        )}
        <button className="topo-usuario" onClick={sair} title="Sair / trocar perfil">
          <span>{perfil?.emoji}</span>
          <span className="topo-usuario-nome">{perfil?.nome}</span>
          <span className="topo-sair">sair</span>
        </button>
      </header>

      <main className="conteudo">
        <Routes>
          <Route path="/" element={<RotaProtegida permissao="painel"><Painel /></RotaProtegida>} />
          <Route path="/mesas" element={<RotaProtegida permissao="mesas"><Mesas /></RotaProtegida>} />
          <Route path="/comanda/:id" element={<RotaProtegida permissao="comanda"><Comanda /></RotaProtegida>} />
          <Route path="/cozinha" element={<RotaProtegida permissao="cozinha"><Cozinha /></RotaProtegida>} />
          <Route path="/config" element={<RotaProtegida permissao="config"><Config /></RotaProtegida>} />
          {SAAS_ATIVO && (
            <Route path="/assinatura" element={<RotaProtegida permissao="config"><Assinatura /></RotaProtegida>} />
          )}
        </Routes>
      </main>

      <NavBar />
    </div>
  )
}

// Decide o que mostrar conforme a sessão. ComandaProvider só monta quando
// já há restaurante (na nuvem) ou sempre (no local), recebendo o id correto.
function Portao() {
  const { carregado, autenticado, precisaEscolherRestaurante, restauranteId } = useAuth()
  const local = useLocation()

  if (!carregado) {
    return <div className="vazio" style={{ paddingTop: 80 }}><span className="emoji">🍔</span>Carregando…</div>
  }

  // Modo nuvem: logou mas ainda não escolheu o restaurante.
  if (precisaEscolherRestaurante) return <EscolherRestaurante />

  // Sem sessão → tela de login do modo atual.
  if (!autenticado || local.pathname === '/login') {
    return MODO === 'cloud' ? <LoginNuvem /> : <Login />
  }

  // Autenticado: monta os dados (passando o restaurante na nuvem).
  return (
    <ComandaProvider restauranteId={restauranteId}>
      <CascaApp />
    </ComandaProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Portao />
    </AuthProvider>
  )
}
