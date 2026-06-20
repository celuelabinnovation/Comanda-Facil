// Camada de persistência. Toda leitura/escrita passa por aqui,
// isolando o resto do app do localStorage. Trocar por IndexedDB ou
// uma API no futuro só exige reescrever este arquivo.

import { seedProdutos, seedMesas, seedPedidos } from '../data/seed.js'

const PREFIXO = 'comandafacil:'
const CHAVES = {
  produtos: PREFIXO + 'produtos',
  mesas: PREFIXO + 'mesas',
  pedidos: PREFIXO + 'pedidos',
}

function ler(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? JSON.parse(bruto) : padrao
  } catch {
    return padrao
  }
}

function gravar(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor))
}

// Carrega os dados de exemplo na primeira execução.
export function inicializarDados() {
  if (localStorage.getItem(CHAVES.produtos) === null) gravar(CHAVES.produtos, seedProdutos)
  if (localStorage.getItem(CHAVES.mesas) === null) gravar(CHAVES.mesas, seedMesas)
  if (localStorage.getItem(CHAVES.pedidos) === null) gravar(CHAVES.pedidos, seedPedidos)
}

export const db = {
  // ----- Produtos -----
  listarProdutos: () => ler(CHAVES.produtos, []),
  salvarProdutos: (lista) => gravar(CHAVES.produtos, lista),

  // ----- Mesas -----
  listarMesas: () => ler(CHAVES.mesas, []),
  salvarMesas: (lista) => gravar(CHAVES.mesas, lista),

  // ----- Pedidos -----
  listarPedidos: () => ler(CHAVES.pedidos, []),
  salvarPedidos: (lista) => gravar(CHAVES.pedidos, lista),

  // Apaga tudo (usado no botão de reset da tela de configurações).
  limparTudo: () => {
    Object.values(CHAVES).forEach((c) => localStorage.removeItem(c))
  },

  // Exporta o estado completo (para backup manual).
  exportarTudo: () => ({
    produtos: ler(CHAVES.produtos, []),
    mesas: ler(CHAVES.mesas, []),
    pedidos: ler(CHAVES.pedidos, []),
    exportadoEm: new Date().toISOString(),
  }),
}
