import { motion } from 'framer-motion'

export default function SocialAuthButton({ icon: Icon, label, onClick }) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-black/30 transition-all flex items-center justify-center gap-2"
    >
      {Icon ? <Icon className="w-4 h-4" /> : null}
      {label}
    </motion.button>
  )
}

