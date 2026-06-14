import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react'
import AuthTabs from '../components/auth/AuthTabs'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'
import AuthHero from '../components/auth/AuthHero'
import VerifyPendingPanel from '../components/auth/VerifyPendingPanel'
import { useAuth } from '../context/AuthContext'


export default function AuthPage() {

  const [tab, setTab] = useState('login')
  const { loading, authLoading, user } = useAuth()
  const [showVerifyPending, setShowVerifyPending] = useState(false)

  // If ProtectedRoute sent us here with needsVerification, show the premium panel.
  // We read it from history state.
  const locationState = (typeof window !== 'undefined' && window.history?.state) || {}
  const needsVerification = !!locationState?.needsVerification



  return (
    <div className="min-h-screen cyber-bg">
      <div className="relative">

        {/* Subtle background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-neon-500/10 blur-3xl" />
          <div className="absolute top-32 -left-24 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[520px] h-[520px] rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 sm:gap-8 items-stretch">
            <AuthHero />

            <div className="glass rounded-3xl p-5 sm:p-7 glow-border shadow-neon self-center">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    TRADEMIND AI
                  </p>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-bold">Smarter Algorithms. Stronger Results.</h1>
                  <p className="mt-3 text-sm sm:text-base text-slate-300">
                    Join TradeMind AI and experience the future of algorithmic trading with intelligence, precision, and automation.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <AuthTabs tab={tab} setTab={setTab} />
              </div>

              <div className="mt-5">
                {loading ? (

                  <div className="flex items-center justify-center py-10">
                    <div className="w-10 h-10 rounded-full border border-neon-500/30 border-t-neon-500/90 animate-spin" />
                  </div>
                ) : needsVerification ? (
                  <VerifyPendingPanel />
                ) : (
                  <AnimatePresence mode="wait">
                    {tab === 'login' ? (
                      <motion.div
                        key="login"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                      >
                        <LoginForm />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="register"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                      >
                        <RegisterForm />
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>



              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-neon-300" />
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Secure Platform</p>
                  </div>
                  <p className="mt-2 text-sm font-semibold">Encrypted workflow</p>
                </div>
                <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-neon-300" />
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Performance Driven</p>
                  </div>
                  <p className="mt-2 text-sm font-semibold">Low-latency UI</p>
                </div>
              </div>

              <div className="mt-5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  Firebase Authentication wired — email verification required.
                </span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

