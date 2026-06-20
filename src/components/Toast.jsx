import { useEffect } from 'react'

// Mensagem temporária no rodapé. Some sozinha após 2,5s.
export default function Toast({ mensagem, tipo = 'ok', aoFechar }) {
  useEffect(() => {
    if (!mensagem) return
    const t = setTimeout(aoFechar, 2500)
    return () => clearTimeout(t)
  }, [mensagem, aoFechar])

  if (!mensagem) return null
  return (
    <div className={`toast ${tipo === 'erro' ? 'erro' : ''}`} role="status" aria-live="polite">
      {mensagem}
    </div>
  )
}
