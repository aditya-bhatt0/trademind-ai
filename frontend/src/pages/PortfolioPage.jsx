import { motion } from 'framer-motion'
import { Database, Wallet } from 'lucide-react'
import Topbar from '../components/Topbar'

const Metric = ({ label, value }) => (
  <div className="rounded-xl border border-slate-700/40 bg-black/20 p-4">
    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{label}</p>
    <p className="mt-2 text-2xl font-bold">{value}</p>
  </div>
)

export default function PortfolioPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Portfolio" subtitle="Holdings, exposure, and risk-aware performance — placeholder premium widgets" />

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <Metric label="Total PnL" value="+12.4%" />
        <Metric label="Net Exposure" value="0.68x" />
        <Metric label="Win Rate" value="54.2%" />
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Holdings</p>
              <h2 className="text-lg font-semibold mt-2">Asset allocation (placeholder)</h2>
            </div>
            <Database className="w-5 h-5 text-neon-200" />
          </div>

          <div className="mt-4 space-y-3">
            {[
              { a: 'NIFTY Options', v: 'Active', p: '+4.3%' },
              { a: 'BANKNIFTY Options', v: 'Monitoring', p: '+2.1%' },
              { a: 'F&O Hybrid', v: 'Running', p: '+6.0%' },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl border border-neon-500/15 bg-black/20 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-200">{r.a}</p>
                  <p className="text-xs text-slate-400 mt-1">Status: {r.v}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full border border-neon-500/25 bg-neon-500/10 text-neon-200 font-semibold">
                  {r.p}
                </span>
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
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Risk Controls</p>
              <h2 className="text-lg font-semibold mt-2">Drawdown throttles</h2>
            </div>
            <Wallet className="w-5 h-5 text-neon-200" />
          </div>

          <p className="text-sm text-slate-300 mt-2">
            Configure per-strategy exposure caps and circuit breakers. This panel is a premium UI placeholder.
          </p>

          <div className="mt-4 space-y-3">
            {[
              { k: 'Max Daily Loss', v: '2.5%' },
              { k: 'Greeks Guard', v: 'On' },
              { k: 'Circuit Breaker', v: 'Armed' },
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

