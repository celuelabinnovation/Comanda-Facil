// Edge Function (Supabase / Deno): recebe eventos do Stripe e mantém o
// plano/assinatura do restaurante atualizados no banco.
//
// Publicar:
//   supabase functions deploy webhook-stripe --no-verify-jwt
//   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
// Configure este endpoint no painel do Stripe (Developers → Webhooks).

import Stripe from 'https://esm.sh/stripe@14?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-06-20' })
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')

// Cliente admin (service role) para escrever ignorando o RLS.
const admin = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
)

Deno.serve(async (req) => {
  const assinatura = req.headers.get('stripe-signature')
  const corpo = await req.text()

  let evento
  try {
    evento = await stripe.webhooks.constructEventAsync(corpo, assinatura, WEBHOOK_SECRET)
  } catch (e) {
    return new Response(`Assinatura inválida: ${e.message}`, { status: 400 })
  }

  try {
    switch (evento.type) {
      case 'checkout.session.completed': {
        const s = evento.data.object
        const restauranteId = s.client_reference_id || s.metadata?.restauranteId
        await admin.from('restaurantes').update({
          plano: 'pro',
          assinatura_status: 'ativa',
          stripe_customer_id: s.customer,
          stripe_subscription_id: s.subscription,
        }).eq('id', restauranteId)
        break
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = evento.data.object
        const ativo = sub.status === 'active' || sub.status === 'trialing'
        await admin.from('restaurantes').update({
          plano: ativo ? 'pro' : 'gratis',
          assinatura_status: ativo ? 'ativa' : 'cancelada',
          assinatura_expira_em: sub.current_period_end
            ? new Date(sub.current_period_end * 1000).toISOString() : null,
        }).eq('stripe_subscription_id', sub.id)
        break
      }
    }
    return new Response('ok', { status: 200 })
  } catch (e) {
    return new Response(`Erro: ${e.message}`, { status: 500 })
  }
})
