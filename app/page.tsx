export default function Home() {
  const takes = [
    { author: "@eth_maxi", text: "Solana goes down every week, it's basically a centralized database", ratio: 2847, stake: "18 SOL", status: "RATIOED" },
    { author: "@web2_vc", text: "NFTs will be bigger than Bitcoin by 2027", ratio: 4201, stake: "25 SOL", status: "RATIOED" },
    { author: "@anon_trader", text: "Every memecoin is a scam and nobody has ever made money from them", ratio: 1567, stake: "8 SOL", status: "SURVIVED" },
    { author: "@btc_only", text: "Smart contracts are a solution looking for a problem", ratio: 3890, stake: "32 SOL", status: "RATIOED" },
    { author: "@defi_doomer", text: "Yield farming is dead and it's never coming back", ratio: 987, stake: "5 SOL", status: "ACTIVE" },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-red-500/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <span className="text-xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Ratio
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://x.com" target="_blank" className="text-gray-400 hover:text-white transition">𝕏</a>
            <button className="bg-red-600 hover:bg-red-500 px-5 py-2 rounded-lg font-medium transition">
              Connect Wallet
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[120px]" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block px-4 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full text-red-300 text-sm mb-6">
            🔥 342 takes being ratioed right now
          </div>
          <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
            Short{" "}
            <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Bad Takes
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            See a terrible opinion? Ratio it with SOL. If the community agrees it&apos;s trash, you win their stake. If the take survives, they win yours.
          </p>
          <div className="flex gap-4 justify-center">
            <button className="bg-red-600 hover:bg-red-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition shadow-lg shadow-red-600/25">
              Start Ratioing
            </button>
            <button className="border border-gray-700 hover:border-gray-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition text-gray-300">
              Post a Take
            </button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16">
            How It <span className="text-red-400">Works</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", icon: "🗣️", title: "Post a Take", desc: "Drop your hottest opinion and stake SOL behind it. Bold takes, bigger stakes." },
              { step: "02", icon: "📉", title: "Get Ratioed", desc: "Anyone can ratio your take by staking against it. Community votes for 24h." },
              { step: "03", icon: "💰", title: "Settle Up", desc: "After 24h, the side with more votes wins. Winners split the losers' stake." },
            ].map((item) => (
              <div key={item.step} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 hover:border-red-500/30 transition group">
                <div className="text-red-500/40 font-mono text-sm mb-4">{item.step}</div>
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold mb-3 group-hover:text-red-300 transition">{item.title}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leaderboard */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Most <span className="text-red-400">Ratioed</span>
          </h2>
          <p className="text-gray-500 text-center mb-12">The worst takes on the internet, ranked by how hard they got ratioed</p>
          <div className="space-y-3">
            {takes.map((t, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-6 py-5 hover:border-red-500/20 transition cursor-pointer group">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-500 text-sm">{t.author}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    t.status === "RATIOED" ? "bg-red-500/20 text-red-400" :
                    t.status === "SURVIVED" ? "bg-green-500/20 text-green-400" :
                    "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-gray-200 group-hover:text-white transition mb-3">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-red-400">📊 {t.ratio} ratio score</span>
                  <span className="text-gray-500">🏆 {t.stake} pot</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-b from-red-900/30 to-transparent border border-red-500/20 rounded-3xl p-12">
            <h2 className="text-4xl font-bold mb-4">Think You&apos;re Right? Prove It.</h2>
            <p className="text-gray-400 mb-8">Put money where your mouth is. The best takes survive.</p>
            <button className="bg-red-600 hover:bg-red-500 px-8 py-3.5 rounded-xl font-semibold text-lg transition shadow-lg shadow-red-600/25">
              Enter the Arena
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>📊</span>
            <span className="text-gray-500">Ratio © 2026</span>
          </div>
          <div className="flex gap-6 text-gray-500">
            <a href="https://x.com" className="hover:text-white transition">𝕏</a>
            <a href="#" className="hover:text-white transition">Docs</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
