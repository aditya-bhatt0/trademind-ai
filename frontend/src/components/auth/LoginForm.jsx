import { useState } from 'react'
import { motion } from 'framer-motion'
import { EyeOff, Mail, ShieldCheck, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import GoogleAuthButton from './GoogleAuthButton'
import { useAuth } from '../../context/AuthContext'


export default function LoginForm() {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [googleBusy, setGoogleBusy] = useState(false)
  const { login, authLoading, loginWithGoogle } = useAuth()

  const navigate = useNavigate()


  const handleSubmit = async (e) => {
    e.preventDefault()
    const cred = await login({ email, password })
    if (cred?.user?.emailVerified) navigate('/dashboard')
  }



  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Operator Login</p>
          <p className="mt-2 text-sm text-slate-300">Enter your credentials to access the TradeMind AI console.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <label className="block">
          <span className="text-xs font-semibold text-slate-300">Email</span>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3">
            <Mail className="w-4 h-4 text-slate-400" />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="w-full bg-transparent outline-none text-sm placeholder:text-slate-500"
              placeholder="you@company.com"
              required
            />
          </div>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-slate-300">Password</span>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3">
            <User className="w-4 h-4 text-slate-400" />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="w-full bg-transparent outline-none text-sm placeholder:text-slate-500"
              placeholder="••••••••"
              required
            />
            <EyeOff className="w-4 h-4 text-slate-500" />
          </div>
        </label>

        <motion.button
          whileTap={{ scale: 0.99 }}
          disabled={authLoading}
          className="w-full rounded-2xl bg-neon-500/15 border border-neon-500/40 px-4 py-3 text-sm font-semibold text-neon-200 hover:bg-neon-500/20 transition-all shadow-[0_0_45px_rgba(168,85,247,0.22)] disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {authLoading ? 'Signing in…' : 'Sign In'}
        </motion.button>

        <div className="flex items-center justify-between gap-3 text-xs text-slate-400">

          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-neon-300" />
            Firebase email/password
          </span>
          <button type="button" className="hover:text-white/90 transition-colors">
            Forgot password?
          </button>
        </div>

        <div className="pt-2">
          <p className="text-xs uppercase tracking-widest text-slate-400">or continue with</p>
          <div className="mt-3 space-y-3">
            <GoogleAuthButton
              disabled={authLoading || googleBusy}
              onClick={async () => {
                setGoogleBusy(true)
                try {
                  await loginWithGoogle()
                } catch (e) {
                  // toast handled in context
                } finally {
                  setGoogleBusy(false)
                }
              }}
            />
          </div>

        </div>
      </div>
    </form>
  )
}


