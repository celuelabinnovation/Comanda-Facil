// Cobrança / assinatura (Fase 4 — micro-SaaS).
//
// O fluxo real de pagamento NUNCA roda no navegador (a chave secreta do
// Stripe não pode ser exposta). O front apenas chama uma Edge Function do
// Supabase, que conversa com o Stripe no servidor.
//
// A Edge Function de exemplo está em supabase/functions/criar-checkout/.
// Enquanto ela não estiver publicada, estas chamadas retornam um aviso
// claro em vez de quebrar — assim o app continua utilizável no plano grátis.

import { supabase } from './supabaseClient.js'

export const cobranca = {
  // Inicia o checkout do plano Pro para um restaurante.
  async assinarPro(restauranteId) {
    try {
      const { data, error } = await supabase.functions.invoke('criar-checkout', {
        body: { restauranteId, plano: 'pro' },
      })
      if (error) throw error
      if (data?.url) {
        window.location.href = data.url // redireciona ao checkout do Stripe
        return { ok: true }
      }
      return { ok: false, erro: 'Resposta inesperada do servidor de pagamento.' }
    } catch (e) {
      return {
        ok: false,
        erro: 'O pagamento ainda não está configurado neste ambiente. ' +
              'Publique a Edge Function "criar-checkout" e configure as chaves do Stripe.',
      }
    }
  },

  // Abre o portal do cliente Stripe (gerenciar/cancelar assinatura).
  async gerenciarAssinatura(restauranteId) {
    try {
      const { data, error } = await supabase.functions.invoke('portal-cliente', {
        body: { restauranteId },
      })
      if (error) throw error
      if (data?.url) { window.location.href = data.url; return { ok: true } }
      return { ok: false, erro: 'Resposta inesperada do servidor.' }
    } catch {
      return { ok: false, erro: 'Portal de assinatura ainda não configurado.' }
    }
  },
}
