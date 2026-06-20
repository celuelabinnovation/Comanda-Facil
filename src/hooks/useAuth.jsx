// Sessão e permissões. Funciona em DOIS modos:
//   - local: login por PIN no aparelho (Fases 1-2).
//   - cloud: login real por e-mail/senha + restaurante (Fases 3-4),
//            o papel (atendente/cozinha/caixa) vem da tabela `membros`.
//
// Em ambos os modos, a UI usa as mesmas chaves: autenticado, perfil, pode().

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { auth } from '../services/auth.js'
import { authNuvem } from '../services/cloud/authNuvem.js'
import { PERFIS, pode as podePerfil } from '../data/perfis.js'
import { MODO } from '../config.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [carregado, setCarregado] = useState(false)

  // ----- estado comum -----
  const [perfilId, setPerfilId] = useState(null)   // 'atendente' | 'cozinha' | 'caixa'

  // ----- estado de nuvem -----
  const [user, setUser] = useState(null)           // usuário Supabase
  const [restaurantes, setRestaurantes] = useState([])
  const [restauranteAtual, setRestauranteAtual] = useState(null)

  // ============ MODO LOCAL ============
  useEffect(() => {
    if (MODO !== 'local') return
    auth.inicializar()
    const s = auth.sessaoAtual()
    if (s) setPerfilId(s.perfilId)
    setCarregado(true)
  }, [])

  const entrarLocal = useCallback((pid, pin) => {
    const r = auth.entrar(pid, pin)
    if (r.ok) setPerfilId(pid)
    return r
  }, [])

  // ============ MODO NUVEM ============
  const carregarRestaurantes = useCallback(async () => {
    const lista = await authNuvem.meusRestaurantes()
    setRestaurantes(lista)
    if (lista.length === 1) selecionarRestaurante(lista[0])
    return lista
  }, [])

  useEffect(() => {
    if (MODO !== 'cloud') return
    let off = () => {}
    async function init() {
      const s = await authNuvem.sessaoAtual()
      if (s) { setUser(s.user); await carregarRestaurantes() }
      off = authNuvem.aoMudarSessao(async (session) => {
        setUser(session?.user || null)
        if (session?.user) await carregarRestaurantes()
        else { setRestaurantes([]); setRestauranteAtual(null); setPerfilId(null) }
      })
      setCarregado(true)
    }
    init()
    return () => off()
  }, [carregarRestaurantes])

  const entrarNuvem = useCallback(async (email, senha) => {
    const r = await authNuvem.entrar(email, senha)
    if (r.ok) { setUser(r.user); await carregarRestaurantes() }
    return r
  }, [carregarRestaurantes])

  const cadastrarNuvem = useCallback((email, senha) => authNuvem.cadastrar(email, senha), [])

  const criarRestaurante = useCallback(async (nome) => {
    const r = await authNuvem.criarRestaurante(nome)
    if (r.ok) await carregarRestaurantes()
    return r
  }, [carregarRestaurantes])

  // Escolhe o restaurante ativo; o papel define o perfil de permissões.
  const selecionarRestaurante = useCallback((rest) => {
    setRestauranteAtual(rest)
    setPerfilId(rest.papel)  // 'atendente' | 'cozinha' | 'caixa'
  }, [])

  // ============ COMUM ============
  const sair = useCallback(async () => {
    if (MODO === 'cloud') await authNuvem.sair()
    else auth.sair()
    setPerfilId(null); setUser(null); setRestauranteAtual(null); setRestaurantes([])
  }, [])

  const perfil = perfilId ? PERFIS[perfilId] : null
  const pode = useCallback((permissao) => (perfilId ? podePerfil(perfilId, permissao) : false), [perfilId])

  // No modo nuvem, "autenticado" exige usuário E restaurante selecionado.
  const autenticado = MODO === 'cloud'
    ? !!user && !!restauranteAtual
    : !!perfilId

  const valor = {
    modo: MODO,
    carregado,
    autenticado,
    perfil,
    pode,
    sair,
    // local
    entrarLocal,
    // nuvem
    user,
    restaurantes,
    restauranteAtual,
    restauranteId: restauranteAtual?.id || null,
    entrarNuvem,
    cadastrarNuvem,
    criarRestaurante,
    selecionarRestaurante,
    precisaEscolherRestaurante: MODO === 'cloud' && !!user && !restauranteAtual,
  }
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
