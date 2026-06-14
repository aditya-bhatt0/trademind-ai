import { Cpu, HardDrive, Signal, Timer } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LiveWidgets({ marketOpen, vpsOnline, cpu, ram, pnl, pulse }) {
  return (
    <div className="glass rounded-2xl p-4 glow-border">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Live VPS & Market</p>
          <h2 className="text-lg font-semibold mt-1">Institutional Monitoring Layer</h2>
        </div>
        <div className="text-xs text-slate-400">Real-time (Simulated)</div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Widget
          icon={<Timer className="w-4 h-4" />}
          title="Market"
          value={marketOpen ? 'OPEN' : 'CLOSED'}
          status={marketOpen}
          desc="Session gate"
        />
        <Widget
          icon={<HardDrive className="w-4 h-4" />}
          title="AWS VPS"
          value={vpsOnline ? 'ONLINE' : 'OFFLINE'}
          status={vpsOnline}
          desc="Execution host"
        />
        <Widget
          icon={<Cpu className="w-4 h-4" />}
          title="CPU"
          value={`${Math.round(cpu)}%`}
          status={cpu < 80}
          desc="Compute load"
        />
        <Widget
          icon={<Signal className="w-4 h-4" />}
          title="RAM"
          value={`${Math.round(ram)}%`}
          status={ram < 85}
          desc="Memory pressure"
        />
      </div>

      <div className="mt-4 rounded-2xl border border-neon-500/15 bg-black/20 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-neon-300 uppercase tracking-widest font-semibold">Strategy PnL</p>
            <p className="text-sm text-slate-300 mt-1">Live profit preview based on simulated fills</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">
              <span className={pnl >= 0 ? 'text-emerald-300' : 'text-red-300'}>
                {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}%
              </span>
            </p>
            <p className="text-xs text-slate-400">Last pulse #{pulse}</p>
          </div>
        </div>

        <motion.div
          className="mt-3 h-2 rounded-full bg-neon-500/10 overflow-hidden border border-neon-500/10"
          initial={false}
          animate={{
            width: `${Math.max(12, Math.min(100, 25 + ((Math.sin(pulse / 3) + 1) / 2) * 75))}%`,
          }}
          transition={{ duration: 0.6 }}
        >
          <div className="h-full bg-gradient-to-r from-neon-500/60 to-neon-400/20 shadow-[0_0_40px_rgba(168,85,247,0.25)]" />
        </motion.div>
      </div>
    </div>
  )
}

function Widget({ icon, title, value, status, desc }) {
  return (
    <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-3">
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-2xl bg-neon-500/10 border border-neon-500/20 flex items-center justify-center">
          <div className={status ? 'text-neon-200' : 'text-red-300'}>{icon}</div>
        </div>
        <span
          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
            status
              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200'
              : 'border-red-500/20 bg-red-500/10 text-red-200'
          }`}
        >
          {status ? 'OK' : 'ALERT'}
        </span>
      </div>
      <p className="text-xs uppercase tracking-widest text-slate-400 mt-2">{title}</p>
      <p className="text-lg font-bold mt-1">{value}</p>
      <p className="text-xs text-slate-400 mt-1">{desc}</p>
    </div>
  )
}

