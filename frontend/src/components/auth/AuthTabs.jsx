import { motion } from 'framer-motion'

export default function AuthTabs({ tab, setTab }) {
  const tabs = [
    { id: 'login', label: 'Sign In' },
    { id: 'register', label: 'Sign Up' },
  ]

  return (
    <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-1">
      <div className="flex items-center gap-1">
        {tabs.map((t) => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all z-10 ${
                active ? 'text-neon-200' : 'text-slate-300 hover:text-white/90'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="authTabBg"
                  className="absolute inset-0 rounded-xl bg-neon-500/15 border border-neon-500/25 shadow-[0_0_28px_rgba(168,85,247,0.22)]"
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

