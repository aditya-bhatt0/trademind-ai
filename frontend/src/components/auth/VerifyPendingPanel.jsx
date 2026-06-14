import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, ShieldCheck, RefreshCw } from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

export default function VerifyPendingPanel() {
  const [busy, setBusy] = useState(false)
  const { user, resendVerification, refreshUser } = useAuth()

  const handleResend = async () => {
    setBusy(true)
    try {
      await resendVerification()
    } finally {
      setBusy(false)
    }
  }

  const handleRefresh = async () => {
    setBusy(true)
    try {
      await refreshUser()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-xl"
      >
        <div className="glass rounded-3xl p-6 sm:p-7 glow-border shadow-neon">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl border border-neon-500/20 bg-neon-500/10 flex items-center justify-center shadow-[0_0_55px_rgba(168,85,247,0.25)]">
              <Mail className="w-5 h-5 text-neon-200" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Email Verification Required</p>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold">Verify to unlock the dashboard</h2>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            We sent a verification email to <span className="text-neon-200 font-semibold">{user?.email}</span>. Once verified,
            click the button below to refresh your session.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleResend}
              disabled={busy}
              className="w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 text-sm font-semibold text-neon-200 hover:bg-black/30 transition-all shadow-[0_0_40px_rgba(168,85,247,0.18)] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {busy ? 'Sending…' : 'Resend verification email'}
            </button>
            <button
              onClick={handleRefresh}
              disabled={busy}
              className="w-full rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 px-4 py-3 text-sm font-extrabold text-white shadow-[0_0_55px_rgba(168,85,247,0.25)] hover:brightness-110 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {busy ? 'Checking…' : 'I verified my email'}
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-neon-300" />
            <span>Verification badge appears after reload.</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

