import { motion } from 'framer-motion'
import { Search, TrendingUp } from 'lucide-react'
import Topbar from '../components/Topbar'

const GlowCard = ({ title, subtitle, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    className="glass rounded-2xl p-5 glow-border"
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{subtitle}</p>
        <h2 className="text-lg font-semibold mt-2">{title}</h2>
      </div>
      <div className="w-11 h-11 rounded-2xl bg-neon-500/15 border border-neon-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.22)]">
        <TrendingUp className="w-5 h-5 text-neon-200" />
      </div>
    </div>
    {children}
  </motion.div>
)

export default function MarketsPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Markets" subtitle="Live market discovery — placeholder premium widgets" />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <GlowCard title="NIFTY Futures" subtitle="Momentum"
        >
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-300">Index Pulse</p>
              <p className="text-neon-200 text-sm font-semibold">+1.24%</p>
            </div>
            <div className="mt-3 h-28 rounded-xl border border-neon-500/15 bg-gradient-to-b from-neon-500/10 to-transparent flex items-end p-4">
              <div className="flex-1 flex gap-2 items-end">
                {Array.from({ length: 16 }).map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: `${10 + Math.round((Math.sin(i / 2) + 1) * 40) / 1.2}%` }}
                    transition={{ duration: 0.6 }}
                    className="w-full bg-neon-500/30 rounded-md shadow-[0_0_22px_rgba(168,85,247,0.2)]"
                  />
                ))}
              </div>
            </div>
          </div>
        </GlowCard>

        <GlowCard title="BANKNIFTY Options" subtitle="Volatility"
        >
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[{ k: 'IV Rank', v: 'High' }, { k: 'Put/Call', v: '0.92' }, { k: 'OI Sweep', v: 'Active' }, { k: 'Trend', v: 'Bullish' }].map(
              (x) => (
                <div key={x.k} className="rounded-xl border border-slate-700/40 bg-black/20 p-3">
                  <p className="text-neon-300 font-semibold text-xs">{x.k}</p>
                  <p className="text-slate-200 mt-1 text-sm font-semibold">{x.v}</p>
                </div>
              )
            )}
          </div>
        </GlowCard>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
            <Search className="w-4 h-4" />
            Market Scanner
          </p>
          <h2 className="text-lg font-semibold mt-2">Opportunity feed (placeholder)</h2>
          <p className="text-sm text-slate-300 mt-2">
            Configure scanner rules for price action, volatility regimes, and execution suitability.
          </p>

          <div className="mt-4 space-y-3">
            {[
              'Breakout watchlist — confirmations pending',
              'IV contraction zone — buy candidates',
              'Liquidity band — execution optimized',
            ].map((t, i) => (
              <div key={i} className="rounded-xl border border-neon-500/15 bg-black/20 px-4 py-3">
                <p className="text-sm font-semibold text-slate-200">{t}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

