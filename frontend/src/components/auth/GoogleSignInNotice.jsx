import { useState } from 'react'
import { motion } from 'framer-motion'
import { Chrome } from 'lucide-react'

export default function GoogleSignInNotice({ message }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="mt-4 rounded-2xl border border-neon-500/15 bg-black/20 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl border border-neon-500/20 bg-neon-500/10 flex items-center justify-center">
          <Chrome className="w-4 h-4 text-neon-200" />
        </div>
        <div>
          <p className="text-sm font-semibold text-neon-200">Google Sign-In</p>
          <p className="text-sm text-slate-300 mt-1">{message}</p>
          <button className="mt-3 text-xs text-slate-400 hover:text-white/90" type="button" onClick={() => setVisible(false)}>
            Dismiss
          </button>
        </div>
      </div>
    </motion.div>
  )
}

