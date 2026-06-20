// Cliente Supabase (criado uma vez). Só é instanciado no modo nuvem.

import { createClient } from '@supabase/supabase-js'
import { SUPABASE, TEM_NUVEM } from '../../config.js'

export const supabase = TEM_NUVEM
  ? createClient(SUPABASE.url, SUPABASE.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null
