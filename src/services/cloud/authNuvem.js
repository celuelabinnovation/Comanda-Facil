// Autenticação na NUVEM via Supabase Auth (e-mail + senha).
// Diferente do PIN local: aqui há contas reais, senha com hash no servidor
// e o vínculo com o restaurante (papel) vem da tabela `membros`.

import { supabase } from './supabaseClient.js'

export const authNuvem = {
  async entrar(email, senha) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) return { ok: false, erro: traduzir(error.message) }
    return { ok: true, user: data.user }
  },

  async cadastrar(email, senha) {
    const { data, error } = await supabase.auth.signUp({ email, password: senha })
    if (error) return { ok: false, erro: traduzir(error.message) }
    return { ok: true, user: data.user }
  },

  async sair() {
    await supabase.auth.signOut()
  },

  async sessaoAtual() {
    const { data } = await supabase.auth.getSession()
    return data.session
  },

  // Restaurantes do usuário + o papel dele em cada um.
  async meusRestaurantes() {
    const { data, error } = await supabase
      .from('membros')
      .select('papel, restaurantes(id, nome, plano, assinatura_status, assinatura_expira_em)')
      .order('criado_em', { ascending: true })
    if (error) throw error
    return (data || []).map((m) => ({
      id: m.restaurantes.id,
      nome: m.restaurantes.nome,
      papel: m.papel,
      plano: m.restaurantes.plano,
      assinaturaStatus: m.restaurantes.assinatura_status,
      assinaturaExpiraEm: m.restaurantes.assinatura_expira_em,
    }))
  },

  // Cria um restaurante novo (o usuário vira caixa) e popula exemplos.
  async criarRestaurante(nome) {
    const { data: rid, error } = await supabase.rpc('criar_restaurante', { nome_restaurante: nome })
    if (error) return { ok: false, erro: error.message }
    await supabase.rpc('seed_restaurante', { rid })
    return { ok: true, restauranteId: rid }
  },

  // Observa login/logout (mantém a sessão sincronizada na UI).
  aoMudarSessao(callback) {
    const { data } = supabase.auth.onAuthStateChange((_evt, session) => callback(session))
    return () => data.subscription.unsubscribe()
  },
}

function traduzir(msg = '') {
  if (msg.includes('Invalid login')) return 'E-mail ou senha incorretos.'
  if (msg.includes('already registered')) return 'Este e-mail já tem conta.'
  if (msg.includes('Password should be')) return 'A senha precisa de ao menos 6 caracteres.'
  return msg
}
