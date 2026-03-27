'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'

const STAKE_OPTIONS = [50, 100, 250, 500, 1000]

export default function PostPage() {
  const [content, setContent] = useState('')
  const [stake, setStake] = useState(100)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push('/login')
      else setUser(user)
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !content.trim()) return

    setLoading(true)
    setError('')

    const { error: insertError } = await supabase
      .from('takes')
      .insert({
        author_id: user.id,
        content: content.trim(),
        stake_amount: stake,
      })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      router.push('/')
    }
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-zinc-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="pt-8 max-w-lg mx-auto">
      <div className="mb-6">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">
          ← Back
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Drop your take</h1>
        <p className="text-zinc-500 text-sm">You have 24 hours. Make it count.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Content */}
        <div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Your hottest take..."
            maxLength={500}
            rows={4}
            required
            className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none text-[15px] leading-relaxed"
          />
          <div className="flex justify-end mt-1">
            <span className={`text-xs ${content.length > 450 ? 'text-accent' : 'text-zinc-600'}`}>
              {content.length}/500
            </span>
          </div>
        </div>

        {/* Stake selector */}
        <div>
          <label className="text-sm font-medium text-zinc-400 mb-3 block">
            Stake amount 🔥
          </label>
          <div className="flex gap-2">
            {STAKE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStake(s)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  stake === s
                    ? 'bg-accent text-white'
                    : 'bg-dark-card border border-dark-border text-zinc-400 hover:border-accent/30 hover:text-zinc-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-600 mt-2">Higher stakes = more visible in the feed</p>
        </div>

        {error && (
          <div className="bg-accent/10 border border-accent/20 rounded-xl px-4 py-3 text-accent text-sm">
            {error}
          </div>
        )}

        {/* Preview */}
        {content.trim() && (
          <div className="rounded-xl border border-dark-border bg-dark-card/50 p-4">
            <div className="text-xs text-zinc-600 mb-2 font-medium">PREVIEW</div>
            <p className="text-white text-[15px] leading-relaxed">{content}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-xs text-zinc-500">🔥 {stake}</span>
              <span className="text-xs text-zinc-600">⏱ 24h</span>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 text-base"
        >
          {loading ? 'Posting...' : 'Post Take 🔥'}
        </button>
      </form>
    </div>
  )
}
