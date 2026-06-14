import { motion } from 'framer-motion'
import { Download, Terminal } from 'lucide-react'

export default function TerminalPanel({ algoState }) {
  const lines = [
    'boot: algo controller online',
    'vps: handshake channel established',
    'market: signal bus ready',
    'engine: strategy router armed',
  ]

  return (
    <div className="glass rounded-2xl p-4 glow-border">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neon-200" />
          <p className="text-sm font-semibold">Live Terminal / Logs</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">{algoState.running ? 'LIVE STREAM' : 'IDLE'}</span>
          <button className="p-2 rounded-xl bg-black/20 border border-neon-500/15 hover:bg-black/35 transition-all">
            <Download className="w-4 h-4 text-neon-200" />
          </button>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-neon-500/15 bg-black/30 p-3 h-[260px] overflow-auto">
        <div className="space-y-1 font-mono text-xs text-slate-300">
          {lines.map((l, i) => (
            <div key={i} className={i === 0 ? 'text-neon-200' : undefined}>
              <span className="text-slate-500">[{String(12 + i).padStart(2, '0')}:{String(5 + i).padStart(2, '0')}]</span>{' '}
              {l}
            </div>
          ))}

          {algoState.starting && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="text-neon-200"
            >
              [sync] starting algo execution...
            </motion.div>
          )}

          {algoState.running && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="text-emerald-200"
            >
              [engine] Algo Running Successfully
            </motion.div>
          )}

          {!algoState.running && !algoState.starting && (
            <div className="text-slate-400">No active execution. Click START ALGO.</div>
          )}

          {/* Animated placeholders */}
          {algoState.running &&
            Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: i * 0.03 }}
                className="text-slate-300"
              >
                [tick-{i}] executing hedge transitions & order routing...
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  )
}

