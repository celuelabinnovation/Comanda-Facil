// Perfis de acesso e o que cada um pode fazer.
// Nesta fase, a autenticação é LOCAL (PIN no aparelho) — serve como
// controle operacional do dia a dia, não como segurança contra invasão.
// Segurança real (servidor, senha com hash) entra na Fase 3.

export const PERFIS = {
  atendente: {
    id: 'atendente',
    nome: 'Atendente',
    emoji: '🧑‍🍳',
    cor: '#2b6cb0',
    descricao: 'Lança pedidos nas mesas.',
    permissoes: ['mesas', 'comanda', 'lancar_item'],
    rotaInicial: '/mesas',
  },
  cozinha: {
    id: 'cozinha',
    nome: 'Cozinha',
    emoji: '🔥',
    cor: '#d94436',
    descricao: 'Acompanha e prepara os pedidos.',
    permissoes: ['cozinha'],
    rotaInicial: '/cozinha',
  },
  caixa: {
    id: 'caixa',
    nome: 'Caixa / Dono',
    emoji: '💵',
    cor: '#1f6f3d',
    descricao: 'Acesso total: fecha contas, cardápio e relatórios.',
    permissoes: [
      'painel', 'mesas', 'comanda', 'lancar_item',
      'cozinha', 'fechar_conta', 'desconto', 'config', 'relatorio',
    ],
    rotaInicial: '/',
  },
}

// Verifica se um perfil tem determinada permissão.
export function pode(perfilId, permissao) {
  const perfil = PERFIS[perfilId]
  return !!perfil && perfil.permissoes.includes(permissao)
}

export const listaPerfis = Object.values(PERFIS)
