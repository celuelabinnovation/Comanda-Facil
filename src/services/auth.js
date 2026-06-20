// Camada de autenticação local. Guarda os PINs de cada perfil e a
// sessão atual no localStorage. Isolada aqui para, na Fase 3, ser
// substituída por chamadas a uma API sem mexer no resto do app.

const CHAVE_PINS = 'comandafacil:pins'
const CHAVE_SESSAO = 'comandafacil:sessao'

// PINs padrão na primeira execução (o caixa pode trocar em Config).
const PINS_PADRAO = {
  atendente: '1111',
  cozinha: '2222',
  caixa: '0000',
}

function lerPins() {
  try {
    const bruto = localStorage.getItem(CHAVE_PINS)
    return bruto ? JSON.parse(bruto) : PINS_PADRAO
  } catch {
    return PINS_PADRAO
  }
}

export const auth = {
  // Garante que os PINs existam na primeira execução.
  inicializar() {
    if (localStorage.getItem(CHAVE_PINS) === null) {
      localStorage.setItem(CHAVE_PINS, JSON.stringify(PINS_PADRAO))
    }
  },

  // Tenta entrar com perfil + PIN. Retorna {ok, erro}.
  entrar(perfilId, pin) {
    const pins = lerPins()
    if (!pins[perfilId]) return { ok: false, erro: 'Perfil inválido.' }
    if (String(pin) !== String(pins[perfilId])) return { ok: false, erro: 'PIN incorreto.' }
    const sessao = { perfilId, entrouEm: new Date().toISOString() }
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao))
    return { ok: true, sessao }
  },

  // Sessão ativa, ou null.
  sessaoAtual() {
    try {
      const bruto = localStorage.getItem(CHAVE_SESSAO)
      return bruto ? JSON.parse(bruto) : null
    } catch {
      return null
    }
  },

  sair() {
    localStorage.removeItem(CHAVE_SESSAO)
  },

  // Caixa pode alterar os PINs.
  pins: lerPins,
  salvarPins(novos) {
    localStorage.setItem(CHAVE_PINS, JSON.stringify(novos))
  },
}
