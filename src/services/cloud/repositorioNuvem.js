// Repositório de dados na NUVEM (Supabase).
//
// Espelha a mesma interface do `db` local (storage.js), mas assíncrona,
// e sempre filtrando pelo restaurante atual (multi-estabelecimento da Fase 4).
//
// As tabelas e a segurança (RLS) estão em supabase/schema.sql.

import { supabase } from './supabaseClient.js'

// Converte uma linha do banco (snake_case) para o formato usado no app.
const deProduto = (r) => ({ id: r.id, nome: r.nome, categoria: r.categoria, preco: Number(r.preco), ativo: r.ativo })
const deMesa = (r) => ({ id: r.id, nome: r.nome, ativo: r.ativo })
const dePedido = (r) => ({
  id: r.id,
  mesaId: r.mesa_id,
  mesaNome: r.mesa_nome,
  status: r.status,
  criadoEm: r.criado_em,
  itens: r.itens || [],
  desconto: Number(r.desconto || 0),
  pagamento: r.pagamento,
  fechadoEm: r.fechado_em,
})

export function criarRepositorioNuvem(restauranteId) {
  const rid = restauranteId

  return {
    // ---------- PRODUTOS ----------
    async listarProdutos() {
      const { data, error } = await supabase
        .from('produtos').select('*').eq('restaurante_id', rid).order('nome')
      if (error) throw error
      return data.map(deProduto)
    },
    async salvarProduto(p) {
      const linha = { restaurante_id: rid, nome: p.nome, categoria: p.categoria, preco: p.preco, ativo: p.ativo ?? true }
      if (p.id) {
        const { error } = await supabase.from('produtos').update(linha).eq('id', p.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('produtos').insert(linha)
        if (error) throw error
      }
    },
    async removerProduto(id) {
      const { error } = await supabase.from('produtos').delete().eq('id', id)
      if (error) throw error
    },

    // ---------- MESAS ----------
    async listarMesas() {
      const { data, error } = await supabase
        .from('mesas').select('*').eq('restaurante_id', rid).order('nome')
      if (error) throw error
      return data.map(deMesa)
    },
    async salvarMesa(m) {
      const linha = { restaurante_id: rid, nome: m.nome, ativo: m.ativo ?? true }
      if (m.id) {
        const { error } = await supabase.from('mesas').update(linha).eq('id', m.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('mesas').insert(linha)
        if (error) throw error
      }
    },
    async removerMesa(id) {
      const { error } = await supabase.from('mesas').delete().eq('id', id)
      if (error) throw error
    },

    // ---------- PEDIDOS ----------
    async listarPedidos() {
      const { data, error } = await supabase
        .from('pedidos').select('*').eq('restaurante_id', rid).order('criado_em', { ascending: false })
      if (error) throw error
      return data.map(dePedido)
    },
    async criarPedido(pedido) {
      const linha = {
        restaurante_id: rid,
        mesa_id: pedido.mesaId,
        mesa_nome: pedido.mesaNome,
        status: pedido.status,
        itens: pedido.itens,
        desconto: pedido.desconto || 0,
        pagamento: pedido.pagamento,
        fechado_em: pedido.fechadoEm,
      }
      const { data, error } = await supabase.from('pedidos').insert(linha).select().single()
      if (error) throw error
      return dePedido(data)
    },
    async atualizarPedido(pedido) {
      const linha = {
        mesa_nome: pedido.mesaNome,
        status: pedido.status,
        itens: pedido.itens,
        desconto: pedido.desconto || 0,
        pagamento: pedido.pagamento,
        fechado_em: pedido.fechadoEm,
      }
      const { error } = await supabase.from('pedidos').update(linha).eq('id', pedido.id)
      if (error) throw error
    },
    async removerPedido(id) {
      const { error } = await supabase.from('pedidos').delete().eq('id', id)
      if (error) throw error
    },

    // ---------- TEMPO REAL ----------
    // Avisa quando qualquer pedido do restaurante muda (a cozinha vê na hora).
    assinarPedidos(callback) {
      const canal = supabase
        .channel(`pedidos-${rid}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'pedidos', filter: `restaurante_id=eq.${rid}` },
          () => callback()
        )
        .subscribe()
      return () => supabase.removeChannel(canal)
    },
  }
}
