'use client'

import { useEffect, useState } from 'react'
import { createClient, type Take, type Vote } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

function getTimeRemaining(expiresAt: string): { expired: boolean; display: string; urgency: number } {
  const now = new Date().getTime()
  const end = new Date(expiresAt).getTime()
  const diff = end - now

  if (diff <= 0) return { expired: true, display: 'EXPIRED', urgency: 0 }

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  const urgency = diff / (24 * 60 * 60 * 1000) // 0..1, percentage of 24h remaining

  if (hours > 0) return { expired: false, display: `${hours}h ${minutes}m`, urgency }
  if (minutes > 0) return { expired: false, display: `${minutes}m ${seconds}s`, urgency }
  return { expired: false, display: `${seconds}s`, urgency }
}

function getResult(take: Take): 'ratioed' | 'survived' | 'pending' {
  const now = new Date().getTime()
  const end = new Date(take.expires_at).getTime()
  if (now < end) return 'pending'
  return take.ratio_count > take.based_count ? 'ratioed' : 'survived'
}

export function TakeCard({ take, user }: { take: Take; user: User | null }) {
  const [timer, setTimer] = useState(getTimeRemaining(take.expires_at))
  const [currentTake, setCurrentTake] = useState(take)
  const [userVote, setUserVote] = useState<'ratio' | 'based' | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(getTimeRemaining(currentTake.expires_at))
    }, 1000)
    return () => clearInterval(interval)
  }, [currentTake.expires_at])

  // Fetch user's existing vote
  useEffect(() => {
    if (!user) return
    supabase
      .from('votes')
      .select('vote_type')
      .eq('take_id', currentTake.id)
      .eq('voter_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setUserVote(data.vote_type as 'ratio' | 'based')
      })
  }, [user, currentTake.id])

  // Real-time subscription for this take
  useEffect(() => {
    const channel = supabase
      .channel(`take-${currentTake.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'takes', filter: `id=eq.${currentTake.id}` },
        (payload) => {
          setCurrentTake((prev) => ({ ...prev, ...payload.new }))
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentTake.id])

  const handleVote = async (voteType: 'ratio' | 'based') => {
    if (!user || loading || timer.expired) return
    if (user.id === currentTake.author_id) return // Can't vote on own take

    setLoading(true)
    try {
      if (userVote === voteType) {
        // Remove vote
        await supabase
          .from('votes')
          .delete()
          .eq('take_id', currentTake.id)
          .eq('voter_id', user.id)
        setUserVote(null)
        setCurrentTake(prev => ({
          ...prev,
          [voteType === 'ratio' ? 'ratio_count' : 'based_count']:
            prev[voteType === 'ratio' ? 'ratio_count' : 'based_count'] - 1
        }))
      } else if (userVote) {
        // Change vote
        await supabase
          .from('votes')
          .update({ vote_type: voteType })
          .eq('take_id', currentTake.id)
          .eq('voter_id', user.id)
        const oldType = userVote
        setUserVote(voteType)
        setCurrentTake(prev => ({
          ...prev,
          [oldType === 'ratio' ? 'ratio_count' : 'based_count']:
            prev[oldType === 'ratio' ? 'ratio_count' : 'based_count'] - 1,
          [voteType === 'ratio' ? 'ratio_count' : 'based_count']:
            prev[voteType === 'ratio' ? 'ratio_count' : 'based_count'] + 1
        }))
      } else {
        // New vote
        await supabase
          .from('votes')
          .insert({ take_id: currentTake.id, voter_id: user.id, vote_type: voteType })
        setUserVote(voteType)
        setCurrentTake(prev => ({
          ...prev,
          [voteType === 'ratio' ? 'ratio_count' : 'based_count']:
            prev[voteType === 'ratio' ? 'ratio_count' : 'based_count'] + 1
        }))
      }
    } catch (err) {
      console.error('Vote error:', err)
    }
    setLoading(false)
  }

  const result = getResult(currentTake)
  const totalVotes = currentTake.ratio_count + currentTake.based_count
  const ratioPercent = totalVotes > 0 ? (currentTake.ratio_count / totalVotes) * 100 : 50
  const authorName = (currentTake as any).profiles?.display_name || 'anon'

  return (
    <div className={`relative rounded-xl border p-5 transition-all ${
      result === 'ratioed' ? 'border-accent/30 bg-accent/5 glow-red' :
      result === 'survived' ? 'border-based/30 bg-based/5 glow-green' :
      'border-dark-border bg-dark-card hover:border-dark-border/80'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent/40 to-purple-500/40 flex items-center justify-center">
            <span className="text-xs font-bold text-white">{authorName[0]?.toUpperCase()}</span>
          </div>
          <span className="text-sm font-medium text-zinc-300">{authorName}</span>
          <span className="text-xs text-zinc-600">·</span>
          <span className="text-xs text-zinc-600">
            {new Date(currentTake.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-500 bg-white/5 px-2 py-0.5 rounded">
            🔥 {currentTake.stake_amount}
          </span>
        </div>
      </div>

      {/* Content */}
      <p className="text-white text-[15px] leading-relaxed mb-4">{currentTake.content}</p>

      {/* Progress bar */}
      {totalVotes > 0 && (
        <div className="h-1 rounded-full bg-dark-border mb-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-accent/60 transition-all duration-500"
            style={{ width: `${ratioPercent}%` }}
          />
        </div>
      )}

      {/* Vote buttons and timer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {result === 'pending' ? (
            <>
              <button
                onClick={() => handleVote('ratio')}
                disabled={!user || loading || user?.id === currentTake.author_id}
                className={`vote-btn flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  userVote === 'ratio'
                    ? 'bg-accent text-white'
                    : 'bg-accent/10 text-accent hover:bg-accent/20'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              >
                <span>💀</span>
                <span>Ratio</span>
                <span className="text-xs opacity-70">{currentTake.ratio_count}</span>
              </button>
              <button
                onClick={() => handleVote('based')}
                disabled={!user || loading || user?.id === currentTake.author_id}
                className={`vote-btn flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  userVote === 'based'
                    ? 'bg-based text-white'
                    : 'bg-based/10 text-based hover:bg-based/20'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              >
                <span>👑</span>
                <span>Based</span>
                <span className="text-xs opacity-70">{currentTake.based_count}</span>
              </button>
            </>
          ) : (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold ${
              result === 'ratioed' ? 'bg-accent/20 text-accent' : 'bg-based/20 text-based'
            }`}>
              <span>{result === 'ratioed' ? '💀' : '👑'}</span>
              <span>{result === 'ratioed' ? 'RATIOED' : 'SURVIVED'}</span>
              <span className="text-xs opacity-60 font-normal ml-1">
                {currentTake.ratio_count}:{currentTake.based_count}
              </span>
            </div>
          )}
        </div>

        {/* Timer */}
        <div className={`text-xs font-mono px-2.5 py-1 rounded-lg ${
          timer.expired
            ? 'bg-zinc-800 text-zinc-500'
            : timer.urgency < 0.1
              ? 'bg-accent/20 text-accent animate-pulse-red'
              : 'bg-white/5 text-zinc-400'
        }`}>
          {timer.expired ? '⏱ Done' : `⏱ ${timer.display}`}
        </div>
      </div>
    </div>
  )
}
