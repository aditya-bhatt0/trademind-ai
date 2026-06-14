import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export default function StrategyCard({ strategy, isActive, algoState, onSelect, onStart, onStop }) {
  const isRunningThis = algoState.running && isActive

  return (
    <motion.div
      whileHover={{ y: -3 }}
      onClick={onSelect}
      className={`rounded-2xl border bg-black/25 backdrop-blur p-4 glow-border cursor-pointer relative overflow-hidden ${
        isActive
          ? 'border-neon-500/35 shadow-[0_0_45px_rgba(168,85,247,0.22)]'
          : 'border-neon-500/15'
      }`}
    >
      {/* Neon edge */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className={`absolute -top-10 -left-10 w-32 h-32 rounded-full bg-neon-500/10 blur-xl transition-opacity ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full bg-neon-500/10 blur-xl transition-opacity ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl border border-neon-500/30 bg-neon-500/10 flex items-center justify-center">
              <span className="text-neon-200 font-bold">{String(strategy.id).padStart(2, '0')}</span>
            </div>
            <div>
              <h3 className="text-base font-bold">{strategy.name}</h3>
              <p className="text-xs text-neon-300 mt-1">{strategy.subtitle}</p>
            </div>
          </div>

          <div className="w-10 h-10 rounded-2xl bg-black/35 border border-neon-500/15 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-neon-200" />
          </div>
        </div>

        <p className="text-sm text-slate-300 mt-4 leading-relaxed">{strategy.description}</p>

        {/* Highlights */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {strategy.highlights.slice(0, 2).map((h) => (
            <div key={h} className="rounded-xl border border-neon-500/15 bg-black/20 p-2">
              <p className="text-xs text-neon-200 font-semibold">{h}</p>
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="mt-3 flex flex-wrap gap-2">
          {strategy.features.slice(0, 3).map((f) => (
            <span
              key={f}
              className="text-[11px] px-2.5 py-1 rounded-full border border-slate-700/40 bg-black/20 text-slate-200"
            >
              {f}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isRunningThis ? 'bg-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.35)]' : 'bg-neon-400 shadow-[0_0_25px_rgba(168,85,247,0.35)]'
                }`}
              />
              {isRunningThis ? 'Running' : 'Ready'}
            </div>
          </div>

          {!algoState.running || !isActive ? (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                e.stopPropagation()
                onStart()
              }}
              disabled={algoState.starting}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-neon-500/20 to-neon-500/10 border border-neon-500/40 text-neon-200 font-semibold hover:from-neon-500/30 hover:to-neon-500/15 transition-all shadow-[0_0_45px_rgba(168,85,247,0.18)] disabled:opacity-60"
            >
              {algoState.starting && isActive ? 'STARTING...' : 'START ALGO'}
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                e.stopPropagation()
                onStop()
              }}
              className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 font-semibold hover:bg-red-500/15 transition-all shadow-[0_0_35px_rgba(239,68,68,0.18)]"
            >
              STOP ALGO
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

