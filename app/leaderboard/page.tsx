'use client'

import { useEffect, useState } from 'react'
import { createClient, type Take } from '@/lib/supabase'
import Link from 'next/link'

export default function LeaderboardPage() {
  const [takes, setTakes] = useState<Take[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'ratioed' | 'survived'>('ratioed')
  const supabase = createClient()

  useEffect(() => {
    fetchLeaderboard()
  }, [tab])

  const fetchLeaderboard = async () => {
    setLoading(true)
    const now = new Date().toISOString()

    let query = supabase
      .from('takes')
      .select('*, profiles(*)')
      .lt('expires_at', now)

    if (tab === 'ratioed') {
      // Takes where ratio_count > based_count, ordered by ratio_count
      query = query.order('ratio_count', { ascending: false })
    } else {
      // Takes where based_count > ratio_count, ordered by based_count
      query = query.order('based_count', { ascending: false })
    }

    const { data } = await query.limit(50)
    if (data) {
      const filtered = data.filter((t: any) =>
        tab === 'ratioed' ? t.ratio_count > t.based_count : t.based_count >= t.ratio_count
      )
      setTakes(filtered as Take[])
    }
    setLoading(false)
  }

  const getMedal = (index: number) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  return (
    <div className="pt-8">
      <div className="mb-6">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">
          ← Back
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">🏆 Leaderboard</h1>
        <p className="text-zinc-500 text-sm">The hall of fame (and shame)</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-dark-card rounded-xl p-1 border border-dark-border">
        <button
          onClick={() => setTab('ratioed')}
          className={`flex-1 text-sm font-medium py-2.5 rounded-lg transition-all ${
            tab === 'ratioed'
              ? 'bg-accent/20 text-accent'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          💀 Most Ratioed
        </button>
        <button
          onClick={() => setTab('survived')}
          className={`flex-1 text-sm font-medium py-2.5 rounded-lg transition-all ${
            tab === 'survived'
              ? 'bg-based/20 text-based'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          👑 Most Based
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-xl border border-dark-border bg-dark-card p-4 animate-pulse">
              <div className="h-4 bg-white/5 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : takes.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-zinc-600 text-lg">No expired takes yet.</p>
          <p className="text-zinc-700 text-sm mt-1">Check back in 24h</p>
        </div>
      ) : (
        <div className="space-y-3">
          {takes.map((take, index) => {
            const authorName = (take as any).profiles?.display_name || 'anon'
            const totalVotes = take.ratio_count + take.based_count
            const isRatioed = take.ratio_count > take.based_count

            return (
              <div
                key={take.id}
                className={`rounded-xl border p-4 transition-all ${
                  index < 3
                    ? isRatioed
                      ? 'border-accent/30 bg-accent/5'
                      : 'border-based/30 bg-based/5'
                    : 'border-dark-border bg-dark-card'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-lg font-bold min-w-[2rem] text-center pt-0.5">
                    {getMedal(index)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm leading-relaxed mb-2 line-clamp-2">
                      {take.content}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      <span>by {authorName}</span>
                      <span>·</span>
                      <span className={isRatioed ? 'text-accent font-semibold' : 'text-based font-semibold'}>
                        {isRatioed ? '💀' : '👑'} {take.ratio_count}:{take.based_count}
                      </span>
                      <span>·</span>
                      <span>{totalVotes} votes</span>
                      <span>·</span>
                      <span>🔥 {take.stake_amount}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
