'use client'

import { useEffect, useState } from 'react'
import { createClient, type Take } from '@/lib/supabase'
import { TakeCard } from '@/components/take-card'
import type { User } from '@supabase/supabase-js'
import Link from 'next/link'

export default function FeedPage() {
  const [takes, setTakes] = useState<Take[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'latest' | 'hot' | 'expired'>('latest')
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  useEffect(() => {
    fetchTakes()

    // Real-time: listen for new takes
    const channel = supabase
      .channel('feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'takes' },
        async (payload) => {
          // Fetch the full take with profile
          const { data } = await supabase
            .from('takes')
            .select('*, profiles(*)')
            .eq('id', payload.new.id)
            .single()
          if (data) {
            setTakes((prev) => [data as Take, ...prev])
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [filter])

  const fetchTakes = async () => {
    setLoading(true)
    let query = supabase
      .from('takes')
      .select('*, profiles(*)')

    const now = new Date().toISOString()

    if (filter === 'latest') {
      query = query.order('created_at', { ascending: false })
    } else if (filter === 'hot') {
      query = query.gt('expires_at', now).order('ratio_count', { ascending: false })
    } else if (filter === 'expired') {
      query = query.lt('expires_at', now).order('ratio_count', { ascending: false })
    }

    const { data, error } = await query.limit(50)
    if (!error && data) setTakes(data as Take[])
    setLoading(false)
  }

  return (
    <div className="pt-8">
      {/* Hero */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-white mb-2">
          Post your take.<br />
          <span className="text-accent">Get ratioed.</span>
        </h1>
        <p className="text-zinc-500 text-sm">
          24 hours. One take. Will you survive?
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 mb-6 bg-dark-card rounded-xl p-1 border border-dark-border">
        {(['latest', 'hot', 'expired'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 text-sm font-medium py-2 rounded-lg transition-all ${
              filter === f
                ? 'bg-white/10 text-white'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {f === 'latest' ? '🕐 Latest' : f === 'hot' ? '🔥 Hot' : '💀 Expired'}
          </button>
        ))}
      </div>

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-dark-border bg-dark-card p-5 animate-pulse">
              <div className="h-4 bg-white/5 rounded w-1/3 mb-3" />
              <div className="h-4 bg-white/5 rounded w-full mb-2" />
              <div className="h-4 bg-white/5 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : takes.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-zinc-600 text-lg mb-4">No takes yet.</p>
          {user ? (
            <Link
              href="/post"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-xl font-semibold transition-colors"
            >
              Be the first 🔥
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-xl font-semibold transition-colors"
            >
              Sign in to post
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {takes.map((take) => (
            <TakeCard key={take.id} take={take} user={user} />
          ))}
        </div>
      )}
    </div>
  )
}
