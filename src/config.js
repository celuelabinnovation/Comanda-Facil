// Configuração central de ambiente.
//
// O app funciona em DOIS modos, sem mudar o resto do código:
//   - "local"  → dados no localStorage (Fases 1 e 2). Padrão.
//   - "cloud"  → dados no Supabase com login e tempo real (Fases 3 e 4).
//
// O modo é "cloud" automaticamente quando as variáveis do Supabase
// estão preenchidas (arquivo .env). Caso contrário, cai em "local".
//
// Para ativar a nuvem: copie .env.example para .env e preencha as chaves.

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const TEM_NUVEM = Boolean(url && anonKey)

// Permite forçar o modo local mesmo com chaves presentes (útil para testes).
const forcarLocal = import.meta.env.VITE_FORCAR_LOCAL === 'true'

export const MODO = TEM_NUVEM && !forcarLocal ? 'cloud' : 'local'

export const SUPABASE = { url, anonKey }

// Fase 4: liga as telas de assinatura/planos. Só faz sentido no modo nuvem.
export const SAAS_ATIVO = import.meta.env.VITE_SAAS === 'true' && MODO === 'cloud'
