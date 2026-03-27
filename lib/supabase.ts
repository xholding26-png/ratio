import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export type Profile = {
  id: string
  email: string
  display_name: string
  avatar_url: string | null
  created_at: string
}

export type Take = {
  id: string
  author_id: string
  content: string
  stake_amount: number
  created_at: string
  expires_at: string
  ratio_count: number
  based_count: number
  profiles?: Profile
}

export type Vote = {
  id: string
  take_id: string
  voter_id: string
  vote_type: 'ratio' | 'based'
  created_at: string
}
