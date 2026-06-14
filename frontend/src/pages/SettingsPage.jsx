import { motion } from 'framer-motion'
import { Settings2, Wrench } from 'lucide-react'
import Topbar from '../components/Topbar'

const Field = ({ label, hint }) => (
  <div className="space-y-2">
    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{label}</p>
    <input
      placeholder={hint}
      className="w-full rounded-2xl bg-black/30 border border-neon-500/15 px-4 py-3 text-sm outline-none focus:border-neon-500/40 shadow-neon"
    />
  </div>
)

export default function SettingsPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Settings" subtitle="Control plane preferences — placeholder premium UI" />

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
                <Settings2 className="w-4 h-4" />
                Execution Configuration
              </p>
              <h2 className="text-lg font-semibold mt-2">Remote control parameters</h2>
              <p className="text-sm text-slate-300 mt-2">
                Update dashboard behavior and operator preferences. This UI is fully integrated and route-aware.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="API Base URL" hint="http://127.0.0.1:5000" />
            <Field label="Refresh Interval (ms)" hint="1500" />
            <Field label="Alert Thresholds" hint="Risk > 0.80" />
            <Field label="Enable Neon Animations" hint="true" />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button className="px-5 py-3 rounded-2xl bg-neon-500/15 border border-neon-500/40 text-neon-200 font-semibold hover:bg-neon-500/20 transition-all shadow-[0_0_45px_rgba(168,85,247,0.22)]">
              Save Changes
            </button>
            <button className="px-5 py-3 rounded-2xl bg-black/30 border border-slate-700/50 text-slate-200 font-semibold hover:bg-black/45 transition-all">
              Reset
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass rounded-2xl p-5 glow-border"
        >
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Operator Notes
          </p>
          <h2 className="text-lg font-semibold mt-2">Institutional-grade defaults</h2>
          <p className="text-sm text-slate-300 mt-2">
            In production, this page would persist preferences and synchronize with backend control endpoints.
          </p>

          <div className="mt-4 space-y-3">
            {["Changes apply instantly in UI", "Execution uses backend configuration", "Audit-friendly operations"].map((t, i) => (
              <div key={i} className="rounded-xl border border-slate-700/40 bg-black/20 px-4 py-3">
                <p className="text-sm font-semibold text-slate-200">{t}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

