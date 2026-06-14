import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LogoutButton({ onLogout, disabled }) {
  const [hover, setHover] = useState(false)

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onLogout}
      disabled={disabled}
      className="hidden sm:inline-flex items-center gap-2 p-2.5 rounded-2xl bg-black/30 border border-neon-500/15 hover:bg-black/45 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
    >
      <LogOut className="w-4 h-4 text-neon-200" style={{ opacity: hover ? 1 : 0.9 }} />
      <span className="text-sm font-semibold text-neon-200">Logout</span>
    </motion.button>
  )
}

