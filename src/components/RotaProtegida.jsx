import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

// Envolve uma rota. Se não logado, manda ao login.
// Se logado sem a permissão exigida, mostra aviso amigável.
export default function RotaProtegida({ permissao, children }) {
  const { autenticado, pode, perfil } = useAuth()

  if (!autenticado) return <Navigate to="/login" replace />

  if (permissao && !pode(permissao)) {
    return (
      <div className="vazio">
        <span className="emoji">🔒</span>
        Esta área é restrita.
        <p style={{ marginTop: 6 }}>
          O perfil <strong>{perfil?.nome}</strong> não tem acesso aqui.
        </p>
      </div>
    )
  }

  return children
}
