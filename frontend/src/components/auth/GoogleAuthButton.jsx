import { useState } from 'react'
import { motion } from 'framer-motion'
import { Chrome } from 'lucide-react'

export default function GoogleAuthButton({ onClick, disabled }) {
  const [hovering, setHovering] = useState(false)

  return (
    <motion.button
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-black/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
    >
      <Chrome className="w-4 h-4" style={{ opacity: hovering ? 1 : 0.9 }} />
      Continue with Google
    </motion.button>
  )
}

