import { motion } from 'framer-motion'
import { HardDrive, ShieldCheck, Terminal, Wifi } from 'lucide-react'
import Topbar from '../components/Topbar'

const SmallCard = ({ icon: Icon, label, value }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    className="glass rounded-2xl p-5 glow-border"
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{label}</p>
        <h2 className="text-lg font-semibold mt-2">{value}</h2>
      </div>
      <Icon className="w-5 h-5 text-neon-200" />
    </div>
  </motion.div>
)

export default function VpsPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="VPS" subtitle="Infrastructure health, sync pulses, and execution stability — placeholder" />

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <SmallCard icon={Wifi} label="VPS Status" value="Online" />
        <SmallCard icon={Terminal} label="Log Sync" value="Healthy" />
        <SmallCard icon={ShieldCheck} label="Security" value="Operational" />
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">System Metrics</p>
          <h2 className="text-lg font-semibold mt-2">CPU / RAM / Throughput</h2>
          <p className="text-sm text-slate-300 mt-2">
            This is a high-end UI placeholder matching your neon-glass dashboard style.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { k: 'CPU Load', v: '27%' },
              { k: 'RAM Usage', v: '38%' },
              { k: 'Heartbeat', v: 'Active' },
            ].map((x) => (
              <div key={x.k} className="rounded-xl border border-slate-700/40 bg-black/20 px-4 py-3">
                <p className="text-neon-300 font-semibold text-xs">{x.k}</p>
                <p className="text-slate-200 font-semibold text-sm mt-1">{x.v}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 h-28 rounded-xl border border-neon-500/15 bg-gradient-to-b from-neon-500/10 to-transparent flex items-end p-4">
            <div className="flex-1 flex gap-2 items-end">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="w-full bg-neon-500/30 rounded-md shadow-[0_0_22px_rgba(168,85,247,0.2)]"
                  style={{ height: `${18 + Math.round((Math.cos(i / 3) + 1) * 50) / 1.4}%` }}
                />
              ))}
            </div>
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
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Storage</p>
              <h2 className="text-lg font-semibold mt-2">Log output channel</h2>
            </div>
            <HardDrive className="w-5 h-5 text-neon-200" />
          </div>

          <div className="mt-4 space-y-3">
            {[
              { k: 'output.log', v: 'Writable' },
              { k: 'Rotation', v: 'Scheduled' },
              { k: 'Retention', v: '14 days' },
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

