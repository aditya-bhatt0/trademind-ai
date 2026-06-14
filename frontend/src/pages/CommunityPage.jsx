import { motion } from 'framer-motion'
import { MessageCircle, Sparkles } from 'lucide-react'
import Topbar from '../components/Topbar'

export default function CommunityPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Community" subtitle="AI trading social feed — placeholder premium UI" />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Feed
              </p>
              <h2 className="text-lg font-semibold mt-2">Operator insights & community signals</h2>
              <p className="text-sm text-slate-300 mt-2">
                Post, discuss, and validate signal quality with neon-glass UX.
              </p>
            </div>
            <div className="text-xs text-slate-400">Live (Simulated)</div>
          </div>

          <div className="mt-4 space-y-3">
            {[
              { who: 'NeonQuant', tag: 'Risk Gate', body: 'Volatility regime confirmed — entries aligned with premium decay.' },
              { who: 'AlphaDesk', tag: 'Execution', body: 'Latency stable under load — watcher thread healthy.' },
              { who: 'TradeMind AI', tag: 'AI Signals', body: 'Signal confidence increased after multi-timeframe confirmation.' },
            ].map((p, i) => (
              <div key={i} className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{p.who}</p>
                    <p className="text-xs text-slate-400 mt-1">{p.tag}</p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full border border-neon-500/25 bg-neon-500/10 text-neon-200 font-semibold">
                    Verified
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-3">{p.body}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Trust Indicators
          </p>
          <h2 className="text-lg font-semibold mt-2">Security & signal integrity</h2>
          <p className="text-sm text-slate-300 mt-2">
            Institutional UX for vetting contributors and filtering unreliable content.
          </p>

          <div className="mt-4 space-y-3">
            {[
              { k: 'Auth Checks', v: 'Passed' },
              { k: 'Content Risk', v: 'Low' },
              { k: 'Replay Safety', v: 'On' },
            ].map((x) => (
              <div key={x.k} className="rounded-xl border border-slate-700/40 bg-black/20 px-4 py-3">
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{x.k}</p>
                <p className="text-slate-200 font-semibold mt-1">{x.v}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

