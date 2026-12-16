import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vafsglvcrjrwrexpoyqy.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_nd6NPuGx1MWCoDQ7imeZ0g_SYJieUXd'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
