// Estado global das comandas. Funciona em DOIS modos, de forma transparente:
//   - local: persiste no localStorage (Fases 1 e 2).
//   - cloud: persiste no Supabase e recebe mudanças em tempo real (Fase 3+).
//
// As telas usam sempre a MESMA API (produtos, mesas, pedidos, ações).
// Quem decide o modo é src/config.js + a sessão de nuvem.

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { db, inicializarDados } from '../services/storage.js'
import { criarRepositorioNuvem } from '../services/cloud/repositorioNuvem.js'
import { novoId, subtotalPedido } from '../utils/format.js'
import { MODO } from '../config.js'

const ComandaContext = createContext(null)

// restauranteId só é usado no modo nuvem (vem do AuthProvider de nuvem).
export function ComandaProvider({ children, restauranteId = null }) {
  const ehNuvem = MODO === 'cloud' && !!restauranteId
  const repo = useRef(null)

  const [produtos, setProdutos] = useState([])
  const [mesas, setMesas] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [pronto, setPronto] = useState(false)

  // ---------- Carregamento ----------
  const recarregarNuvem = useCallback(async () => {
    if (!repo.current) return
    const [pr, ms, pe] = await Promise.all([
      repo.current.listarProdutos(),
      repo.current.listarMesas(),
      repo.current.listarPedidos(),
    ])
    setProdutos(pr); setMesas(ms); setPedidos(pe)
  }, [])

  useEffect(() => {
    let cancelar = () => {}
    async function iniciar() {
      if (ehNuvem) {
        repo.current = criarRepositorioNuvem(restauranteId)
        await recarregarNuvem()
        // Tempo real: qualquer mudança nos pedidos recarrega a lista.
        cancelar = repo.current.assinarPedidos(() => recarregarNuvem())
      } else {
        inicializarDados()
        setProdutos(db.listarProdutos())
        setMesas(db.listarMesas())
        setPedidos(db.listarPedidos())
      }
      setPronto(true)
    }
    iniciar()
    return () => cancelar()
  }, [ehNuvem, restauranteId, recarregarNuvem])

  // No modo local, persiste cada coleção quando muda.
  useEffect(() => { if (pronto && !ehNuvem) db.salvarProdutos(produtos) }, [produtos, pronto, ehNuvem])
  useEffect(() => { if (pronto && !ehNuvem) db.salvarMesas(mesas) }, [mesas, pronto, ehNuvem])
  useEffect(() => { if (pronto && !ehNuvem) db.salvarPedidos(pedidos) }, [pedidos, pronto, ehNuvem])

  // ---------- PRODUTOS ----------
  const salvarProduto = useCallback(async (dados) => {
    if (ehNuvem) { await repo.current.salvarProduto(dados); await recarregarNuvem(); return }
    setProdutos((atual) => {
      if (dados.id) return atual.map((p) => (p.id === dados.id ? { ...p, ...dados } : p))
      return [...atual, { ...dados, id: novoId('p'), ativo: true }]
    })
  }, [ehNuvem, recarregarNuvem])

  const removerProduto = useCallback(async (id) => {
    if (ehNuvem) { await repo.current.removerProduto(id); await recarregarNuvem(); return }
    setProdutos((atual) => atual.filter((p) => p.id !== id))
  }, [ehNuvem, recarregarNuvem])

  // ---------- MESAS ----------
  const salvarMesa = useCallback(async (dados) => {
    if (ehNuvem) { await repo.current.salvarMesa(dados); await recarregarNuvem(); return }
    setMesas((atual) => {
      if (dados.id) return atual.map((m) => (m.id === dados.id ? { ...m, ...dados } : m))
      return [...atual, { ...dados, id: novoId('m'), ativo: true }]
    })
  }, [ehNuvem, recarregarNuvem])

  const removerMesa = useCallback(async (id) => {
    if (ehNuvem) { await repo.current.removerMesa(id); await recarregarNuvem(); return }
    setMesas((atual) => atual.filter((m) => m.id !== id))
  }, [ehNuvem, recarregarNuvem])

  // ---------- PEDIDOS ----------
  const pedidoAbertoDaMesa = useCallback(
    (mesaId) => pedidos.find((p) => p.mesaId === mesaId && p.status !== 'fechado'),
    [pedidos]
  )

  // Cria ou recupera a comanda aberta de uma mesa.
  // No modo nuvem grava primeiro e retorna o registro com o id real do banco.
  const abrirOuObterComanda = useCallback(
    async (mesa) => {
      const existente = pedidos.find((p) => p.mesaId === mesa.id && p.status !== 'fechado')
      if (existente) return existente
      const base = {
        mesaId: mesa.id, mesaNome: mesa.nome, status: 'recebido',
        criadoEm: new Date().toISOString(), itens: [], desconto: 0,
        pagamento: null, fechadoEm: null,
      }
      if (ehNuvem) {
        const criado = await repo.current.criarPedido(base)
        await recarregarNuvem()
        return criado
      }
      const novo = { ...base, id: novoId('ped') }
      setPedidos((atual) => [...atual, novo])
      return novo
    },
    [pedidos, ehNuvem, recarregarNuvem]
  )

  // Helper: aplica uma transformação local e, na nuvem, persiste o resultado.
  const mutarPedido = useCallback(async (pedidoId, transformar) => {
    const alvo = pedidos.find((p) => p.id === pedidoId)
    if (!alvo) return
    const novo = transformar(alvo)
    if (ehNuvem) {
      await repo.current.atualizarPedido(novo)
      await recarregarNuvem()
    } else {
      setPedidos((atual) => atual.map((p) => (p.id === pedidoId ? novo : p)))
    }
  }, [pedidos, ehNuvem, recarregarNuvem])

  const adicionarItem = useCallback((pedidoId, produto, qtd = 1, obs = '') => {
    return mutarPedido(pedidoId, (p) => {
      const idx = p.itens.findIndex((i) => i.produtoId === produto.id && i.obs === obs)
      let itens
      if (idx >= 0) itens = p.itens.map((i, k) => (k === idx ? { ...i, qtd: i.qtd + qtd } : i))
      else itens = [...p.itens, { produtoId: produto.id, nome: produto.nome, preco: produto.preco, qtd, obs }]
      return { ...p, itens }
    })
  }, [mutarPedido])

  const alterarQtdItem = useCallback((pedidoId, index, delta) => {
    return mutarPedido(pedidoId, (p) => ({
      ...p,
      itens: p.itens.map((i, k) => (k === index ? { ...i, qtd: i.qtd + delta } : i)).filter((i) => i.qtd > 0),
    }))
  }, [mutarPedido])

  const mudarStatus = useCallback((pedidoId, status) => {
    return mutarPedido(pedidoId, (p) => ({ ...p, status }))
  }, [mutarPedido])

  const aplicarDesconto = useCallback((pedidoId, valor) => {
    return mutarPedido(pedidoId, (p) => ({ ...p, desconto: Math.max(0, valor) }))
  }, [mutarPedido])

  // RN01: só fecha com ao menos 1 item. RN05: exige pagamento.
  const fecharConta = useCallback(async (pedidoId, pagamento) => {
    const alvo = pedidos.find((p) => p.id === pedidoId)
    if (!alvo) return { ok: false, erro: 'Comanda não encontrada.' }
    if (alvo.itens.length === 0) return { ok: false, erro: 'Adicione ao menos um item antes de fechar.' }
    if (!pagamento) return { ok: false, erro: 'Selecione a forma de pagamento.' }
    await mutarPedido(pedidoId, (p) => ({ ...p, status: 'fechado', pagamento, fechadoEm: new Date().toISOString() }))
    return { ok: true }
  }, [pedidos, mutarPedido])

  const cancelarComanda = useCallback(async (pedidoId) => {
    if (ehNuvem) { await repo.current.removerPedido(pedidoId); await recarregarNuvem(); return }
    setPedidos((atual) => atual.filter((p) => p.id !== pedidoId))
  }, [ehNuvem, recarregarNuvem])

  const valor = {
    pronto, modo: MODO, ehNuvem,
    produtos, mesas, pedidos,
    salvarProduto, removerProduto,
    salvarMesa, removerMesa,
    pedidoAbertoDaMesa, abrirOuObterComanda,
    adicionarItem, alterarQtdItem, mudarStatus,
    aplicarDesconto, fecharConta, cancelarComanda,
    subtotalPedido,
  }

  return <ComandaContext.Provider value={valor}>{children}</ComandaContext.Provider>
}

export function useComanda() {
  const ctx = useContext(ComandaContext)
  if (!ctx) throw new Error('useComanda deve ser usado dentro de ComandaProvider')
  return ctx
}
