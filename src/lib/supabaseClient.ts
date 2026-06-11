import { createClient } from '@supabase/supabase-js'

// Supabase 新APIキー体系（2025〜）に対応
// - クライアント側: Publishable Key (sb_publishable_...)
// - 旧 anon キーの代替。RLS の挙動は同じ低権限ロール
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabasePublishableKey = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY as string

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    '.env.local に VITE_SUPABASE_URL と VITE_SUPABASE_PUBLISHABLE_KEY を設定してください'
  )
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey)
