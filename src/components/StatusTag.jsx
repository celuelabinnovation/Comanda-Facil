import { STATUS } from '../utils/format.js'

// Etiqueta colorida do status do pedido.
export default function StatusTag({ status }) {
  const s = STATUS[status] || { rotulo: status, cor: 'cinza' }
  return <span className={`status ${s.cor}`}>{s.rotulo}</span>
}
