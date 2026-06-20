// Modal estilo "folha" que sobe pela base — confortável no celular.
export default function Modal({ titulo, aberto, aoFechar, children }) {
  if (!aberto) return null
  return (
    <div className="overlay" onClick={aoFechar} role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {titulo && <h3>{titulo}</h3>}
        {children}
      </div>
    </div>
  )
}
