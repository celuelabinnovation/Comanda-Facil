import { NavLink } from 'react-router-dom'
import { useComanda } from '../hooks/useComanda.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import { SAAS_ATIVO } from '../config.js'

// Navegação inferior. Mostra apenas as áreas permitidas ao perfil logado.
export default function NavBar() {
  const { pedidos } = useComanda()
  const { pode } = useAuth()
  const naCozinha = pedidos.filter((p) => p.status === 'recebido' || p.status === 'em_preparo').length

  const classe = ({ isActive }) => (isActive ? 'ativo' : '')

  // Cada aba declara a permissão necessária.
  const abas = [
    { to: '/', perm: 'painel', icone: '📊', rotulo: 'Painel', fim: true },
    { to: '/mesas', perm: 'mesas', icone: '🍽️', rotulo: 'Mesas' },
    { to: '/cozinha', perm: 'cozinha', icone: '🔥', rotulo: 'Cozinha', badge: naCozinha },
    { to: '/config', perm: 'config', icone: '⚙️', rotulo: 'Config' },
    ...(SAAS_ATIVO ? [{ to: '/assinatura', perm: 'config', icone: '⭐', rotulo: 'Plano' }] : []),
  ].filter((a) => pode(a.perm))

  return (
    <nav className="nav">
      {abas.map((a) => (
        <NavLink key={a.to} to={a.to} className={classe} end={a.fim}>
          <span className="icone" style={{ position: 'relative' }}>
            {a.icone}
            {a.badge > 0 && <span className="badge">{a.badge}</span>}
          </span>
          {a.rotulo}
        </NavLink>
      ))}
    </nav>
  )
}
