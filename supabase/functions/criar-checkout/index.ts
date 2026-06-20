// Edge Function (Supabase / Deno): cria uma sessão de checkout do Stripe
// para o plano Pro. Roda no SERVIDOR — a chave secreta nunca vai ao navegador.
//
// Publicar:
//   supabase functions deploy criar-checkout
//   supabase secrets set STRIPE_SECRET_KEY=sk_live_... STRIPE_PRICE_PRO=price_...
//
// Requer também SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (definidas pelo Supabase).

import Stripe from 'https://esm.sh/stripe@14?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2024-06-20' })
const PRICE_PRO = Deno.env.get('STRIPE_PRICE_PRO')
const APP_URL = Deno.env.get('APP_URL') ?? 'http://localhost:5173'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    const { restauranteId } = await req.json()

    // Cliente com a sessão do usuário (valida quem está chamando).
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_ANON_KEY'),
      { global: { headers: { Authorization: req.headers.get('Authorization') } } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return json({ error: 'Não autenticado.' }, 401)

    // Confere que o usuário é caixa do restaurante (segurança extra).
    const { data: membro } = await supabase
      .from('membros').select('papel')
      .eq('user_id', user.id).eq('restaurante_id', restauranteId).single()
    if (!membro || membro.papel !== 'caixa') return json({ error: 'Sem permissão.' }, 403)

    // Cria a sessão de checkout (assinatura mensal).
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: PRICE_PRO, quantity: 1 }],
      success_url: `${APP_URL}/assinatura?sucesso=1`,
      cancel_url: `${APP_URL}/assinatura?cancelado=1`,
      client_reference_id: restauranteId,
      metadata: { restauranteId, userId: user.id },
    })

    return json({ url: session.url })
  } catch (e) {
    return json({ error: String(e?.message || e) }, 500)
  }
})

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}
