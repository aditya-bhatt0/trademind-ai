import { AnimatePresence, motion } from 'framer-motion'
import {
  Bot,
  LayoutDashboard,
  Settings,
  Terminal,
  ShieldCheck,
  Wrench,
  LogIn,
  Search,
  Signal,
  ClipboardList,
  Database,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const MENU = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Strategies', icon: Bot, href: '/strategies' },
  { label: 'AI Signals', icon: Signal, href: '/signals' },
  { label: 'Portfolio', icon: Database, href: '/portfolio' },

  { label: 'VPS Status', icon: ShieldCheck, href: '/vps' },
  { label: 'Logs', icon: Terminal, href: '/logs' },
  { label: 'Settings', icon: Settings, href: '/settings' },
]

function SidebarCard({ activeLabel, setActiveLabel, mobile }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!mobile) setOpen(false)
  }, [mobile])


  const content = (
    <motion.div
      initial={mobile ? { x: -20, opacity: 0 } : false}
      animate={mobile ? { x: 0, opacity: 1 } : undefined}
      transition={{ duration: 0.25 }}
      className={
        mobile
          ? 'fixed top-0 left-0 z-50 w-[270px] h-screen'
          : 'fixed left-0 top-0 h-screen w-[270px]'
      }
    >
      {/* Mobile overlay */}
      {mobile && (
        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 bg-black/60 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
          )}
        </AnimatePresence>
      )}

      {/* Panel */}
      {mobile && (
        <div className="md:hidden fixed top-4 left-4 z-50">
          <button
            onClick={() => setOpen((v) => !v)}
            className="p-3 rounded-2xl bg-black/40 border border-neon-500/20 backdrop-blur hover:bg-black/55 transition-all shadow-[0_0_35px_rgba(168,85,247,0.18)]"
          >
            ☰
          </button>
        </div>
      )}

      {(mobile ? open : true) && (
        <div className="h-full pt-6 px-4">
          <div className="glass rounded-2xl h-[calc(100%-20px)] p-4 overflow-hidden">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-neon-500/15 border border-neon-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.22)]">
                <span className="text-neon-300 font-extrabold tracking-tight">TM</span>
              </div>
              <div>
                <p className="text-xs text-neon-300 uppercase tracking-widest font-semibold">TRADEMIND</p>
                <p className="text-base font-bold leading-tight">AI</p>
              </div>
            </div>

            {/* Menu */}
            <div className="mt-5 space-y-1">
              {MENU.map((m) => {
                const Icon = m.icon
                const active = m.label === activeLabel
                return (
                  <button
                    key={m.label}
                    onClick={() => {
                      setActiveLabel(m.label)
                      if (m.href) navigate(m.href)
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all border ${
                      active
                        ? 'bg-neon-500/12 border-neon-500/35 shadow-[0_0_30px_rgba(168,85,247,0.25)]'
                        : 'bg-black/10 border-transparent hover:bg-black/25 hover:border-neon-500/15'
                    }`}
                  >
                    <span
                      className={`p-2 rounded-lg border transition-colors ${
                        active
                          ? 'border-neon-500/30 bg-neon-500/10 text-neon-200'
                          : 'border-slate-700/40 bg-slate-900/30 text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold">{m.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Bottom support card */}
            <div className="absolute left-4 bottom-4 right-4">
              <div className="rounded-2xl p-4 border border-neon-500/20 bg-black/20 backdrop-blur">
                <p className="text-xs text-neon-300 uppercase tracking-widest font-semibold">Support</p>
                <p className="mt-1 text-sm font-semibold">Institutional-grade assistance</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-neon-300 shadow-[0_0_28px_rgba(168,85,247,0.4)]" />
                  Live status: Operational
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )

  return mobile ? content : content
}

export default function Sidebar({ activeLabel, setActiveLabel, mobile }) {
  return <SidebarCard activeLabel={activeLabel} setActiveLabel={setActiveLabel} mobile={mobile} />
}

