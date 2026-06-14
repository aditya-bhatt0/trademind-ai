import { AnimatePresence, motion } from 'framer-motion'

import { useNavigate } from 'react-router-dom'

export default function MobileMenu({ open, onClose, items, activePath }) {
  const navigate = useNavigate()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-0 top-[62px] z-[9999] px-4 sm:px-6 pointer-events-auto"
        >
          <div className="glass rounded-3xl p-3 border border-neon-500/15 shadow-neon">
            <div className="grid grid-cols-2 gap-2">
              {items.map((it) => {
                const active = it.href === activePath

                return (
                  <button
                    key={it.href}
                    type="button"
                    onClick={() => {
                      // If MobileMenu is used with a wrapper that expects Link/navigation,
                      // we still ensure the menu closes on tap.
console.log('[MobileMenu] clicked', it.href)
                      navigate(it.href)
                      onClose?.()
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-2xl border transition-all ${
                      active
                        ? 'bg-neon-500/12 border-neon-500/35 shadow-[0_0_30px_rgba(168,85,247,0.25)]'
                        : 'bg-black/15 border-transparent hover:bg-black/30 hover:border-neon-500/15'
                    }`}
                  >
                    <div className="text-sm font-semibold">{it.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{it.subLabel}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

