// Edge Function (Supabase / Deno): abre o portal do cliente Stripe para o
// restaurante gerenciar ou cancelar a assinatura.
//
// Publicar: supabase functions deploy portal-cliente

import Stripe from 'https://esm.sh/stripe@14?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-06-20' })
const APP_URL = Deno.env.get('APP_URL') ?? 'http://localhost:5173'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { restauranteId } = await req.json()
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_ANON_KEY'),
      { global: { headers: { Authorization: req.headers.get('Authorization') } } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return json({ error: 'Não autenticado.' }, 401)

    const { data: rest } = await supabase
      .from('restaurantes').select('stripe_customer_id').eq('id', restauranteId).single()
    if (!rest?.stripe_customer_id) return json({ error: 'Sem assinatura ativa.' }, 400)

    const portal = await stripe.billingPortal.sessions.create({
      customer: rest.stripe_customer_id,
      return_url: `${APP_URL}/assinatura`,
    })
    return json({ url: portal.url })
  } catch (e) {
    return json({ error: String(e?.message || e) }, 500)
  }
})

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}
