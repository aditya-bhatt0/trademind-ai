import { motion } from 'framer-motion'
import { Terminal } from 'lucide-react'
import Topbar from '../components/Topbar'

export default function LogsPage() {
  return (
    <div className="px-4 sm:px-6 py-6 max-w-[1240px] mx-auto">
      <Topbar title="Logs" subtitle="Execution traces and operator console — placeholder" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass rounded-2xl p-5 glow-border"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              Live Console
            </p>
            <h2 className="text-lg font-semibold mt-2">Remote output channel (UI placeholder)</h2>
            <p className="text-sm text-slate-300 mt-2">
              In production, this page would stream EC2 output.log updates to the UI.
            </p>
          </div>
          <div className="text-xs text-slate-400">Mode: Simulated</div>
        </div>

        <div className="mt-4 rounded-2xl border border-neon-500/15 bg-black/30 p-4 overflow-hidden">
          <div className="space-y-2 font-mono text-xs">
            {[
              '[boot] connecting to VPS terminal…',
              '[ok] output.log initialized',
              '[info] strategy runner loaded',
              '[pulse] heartbeat tick',
              '[risk] gate evaluation successful',
              '[exec] nohup process watcher armed',
            ].map((line, i) => (
              <div key={i} className="text-slate-200">
                <span className="text-neon-300">{line.split(']')[0] + ']'}</span> {line.split(']').slice(1).join(']').trim()}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.35)]" />
            Stream status: ACTIVE
          </div>
        </div>
      </motion.div>
    </div>
  )
}

