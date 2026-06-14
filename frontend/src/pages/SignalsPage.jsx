import { motion } from 'framer-motion'
import { Bot, Radar, ShieldCheck } from 'lucide-react'
import Topbar from '../components/Topbar'

const SignalCard = ({ title, body, status }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    className="glass rounded-2xl p-5 glow-border"
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{status}</p>
        <h3 className="text-lg font-semibold mt-2">{title}</h3>
        <p className="text-sm text-slate-300 mt-2">{body}</p>
      </div>
      <Bot className="w-5 h-5 text-neon-200" />
    </div>

    <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-300">
      {["Entry", "SL", "Confidence"].map((k) => (
        <div key={k} className="rounded-xl border border-slate-700/40 bg-black/20 px-3 py-2">
          <p className="text-neon-300 font-semibold">{k}</p>
          <p className="mt-1 font-semibold">{k === 'Confidence' ? '0.82' : '—'}</p>
        </div>
      ))}
    </div>
  </motion.div>
)

export default function SignalsPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="AI Signals" subtitle="Model-generated trading signals — placeholder premium UI" />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
        <div className="space-y-5">
          <SignalCard
            status="Live"
            title="Breakout Confirmed — BANKNIFTY"
            body="Multi-timeframe confirmation detected; execution tuned for false-break suppression."
          />
          <SignalCard
            status="Watch"
            title="Volatility Window — NIFTY Options"
            body="Premium decay alignment suggests controlled-entry opportunity with risk gates."
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
                <Radar className="w-4 h-4" />
                Signal Quality
              </p>
              <h2 className="text-lg font-semibold mt-2">Confidence & risk controls</h2>
              <p className="text-sm text-slate-300 mt-2">
                This panel reflects institutional-style filtering and discipline.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-neon-200" />
          </div>

          <div className="mt-4 space-y-3">
            {[
              { k: 'Quality Threshold', v: '0.80' },
              { k: 'Risk Gate', v: 'Enabled' },
              { k: 'Latency Buffer', v: 'Active' },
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

