import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { cobranca } from '../services/cloud/cobranca.js'
import Toast from '../components/Toast.jsx'

// Tela de planos e assinatura do restaurante (apenas modo nuvem + SaaS).
export default function Assinatura() {
  const { restauranteAtual } = useAuth()
  const [toast, setToast] = useState(null)
  const [carregando, setCarregando] = useState(false)

  const plano = restauranteAtual?.plano || 'gratis'
  const ehPro = plano === 'pro'

  const assinar = async () => {
    setCarregando(true)
    const r = await cobranca.assinarPro(restauranteAtual.id)
    setCarregando(false)
    if (!r.ok) setToast({ msg: r.erro, tipo: 'erro' })
  }

  const gerenciar = async () => {
    const r = await cobranca.gerenciarAssinatura(restauranteAtual.id)
    if (!r.ok) setToast({ msg: r.erro, tipo: 'erro' })
  }

  return (
    <div>
      <h2 className="titulo-pagina">Plano e assinatura</h2>
      <p className="subtitulo">
        Plano atual: <strong>{ehPro ? 'Pro' : 'Grátis'}</strong>
      </p>

      <div className="planos">
        <div className={`plano-card ${!ehPro ? 'atual' : ''}`}>
          <div className="plano-nome">Grátis</div>
          <div className="plano-preco">R$ 0</div>
          <ul className="plano-itens">
            <li>1 restaurante</li>
            <li>Comandas, cozinha e caixa</li>
            <li>Sincronização em nuvem</li>
            <li>Relatório do dia</li>
          </ul>
          {!ehPro && <span className="plano-tag">Seu plano</span>}
        </div>

        <div className={`plano-card destaque ${ehPro ? 'atual' : ''}`}>
          <div className="plano-nome">Pro</div>
          <div className="plano-preco">R$ 49<span>/mês</span></div>
          <ul className="plano-itens">
            <li>Tudo do grátis</li>
            <li>Relatórios avançados</li>
            <li>Vários atendentes</li>
            <li>Histórico ilimitado</li>
            <li>Suporte prioritário</li>
          </ul>
          {ehPro ? (
            <button className="btn bloco secundario" onClick={gerenciar}>Gerenciar assinatura</button>
          ) : (
            <button className="btn bloco mostarda" onClick={assinar} disabled={carregando}>
              {carregando ? 'Abrindo…' : 'Assinar o Pro'}
            </button>
          )}
        </div>
      </div>

      <p className="subtitulo" style={{ marginTop: 16, fontSize: '0.82rem' }}>
        O pagamento é processado pelo Stripe em ambiente seguro. Para ativar, é
        preciso publicar a Edge Function de checkout e configurar as chaves —
        veja o guia em DOCUMENTACAO-NUVEM.md.
      </p>

      <Toast mensagem={toast?.msg} tipo={toast?.tipo} aoFechar={() => setToast(null)} />
    </div>
  )
}
