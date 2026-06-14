import { motion } from 'framer-motion'
import { Globe, PlugZap, ShieldCheck } from 'lucide-react'
import Topbar from '../components/Topbar'

export default function BrokersPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Brokers" subtitle="Connections, routing, and execution adapters — placeholder" />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Execution Adapters</p>
          <h2 className="text-lg font-semibold mt-2">Broker connectivity status</h2>
          <p className="text-sm text-slate-300 mt-2">
            In production, each adapter would manage auth sessions and routing to the remote execution layer.
          </p>

          <div className="mt-4 space-y-3">
            {[
              { name: 'Smart Order Router', status: 'Operational', icon: PlugZap },
              { name: 'Options Execution Engine', status: 'Online', icon: PlugZap },
              { name: 'Risk Throttle Layer', status: 'Armed', icon: ShieldCheck },
            ].map((x) => (
              <div key={x.name} className="rounded-xl border border-neon-500/15 bg-black/20 px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <x.icon className="w-4 h-4 text-neon-200" />
                  <p className="text-sm font-semibold text-slate-200">{x.name}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full border border-neon-500/25 bg-neon-500/10 text-neon-200 font-semibold">
                  {x.status}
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
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Network Routing
          </p>
          <h2 className="text-lg font-semibold mt-2">Adaptive execution pathways</h2>
          <p className="text-sm text-slate-300 mt-2">
            Placeholder routes and routing metrics to match your premium fintech layout.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { k: 'Primary Route', v: 'Active' },
              { k: 'Fallback Route', v: 'Ready' },
              { k: 'Latency Buffer', v: 'Low' },
              { k: 'Failover', v: 'Enabled' },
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

