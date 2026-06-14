import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, ShieldCheck, User } from 'lucide-react'
import SocialAuthButton from './SocialAuthButton'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function RegisterForm() {

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const { signup, authLoading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      // Context-level toast will not handle this; keep UI simple
      alert('Passwords do not match')
      return
    }
    await signup({ email, password })
    // User must verify email before dashboard access.
    navigate('/auth')

  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">New Operator Registration</p>
        <p className="mt-2 text-sm text-slate-300">Create your account to start exploring TradeMind AI strategies.</p>
      </div>

      <div className="mt-5 space-y-3">
        <label className="block">
          <span className="text-xs font-semibold text-slate-300">Full Name</span>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3">
            <User className="w-4 h-4 text-slate-400" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent outline-none text-sm placeholder:text-slate-500"
              placeholder="John Trader"
            />
          </div>
        </label>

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
              placeholder="Create a strong password"
              required
            />
          </div>
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-slate-300">Confirm Password</span>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3">
            <User className="w-4 h-4 text-slate-400" />
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type="password"
              className="w-full bg-transparent outline-none text-sm placeholder:text-slate-500"
              placeholder="Re-enter password"
              required
            />
          </div>
        </label>

        <motion.button
          whileTap={{ scale: 0.99 }}
          disabled={authLoading}
          className="w-full rounded-2xl bg-neon-500/15 border border-neon-500/40 px-4 py-3 text-sm font-semibold text-neon-200 hover:bg-neon-500/20 transition-all shadow-[0_0_45px_rgba(168,85,247,0.22)] disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {authLoading ? 'Creating…' : 'Create Account'}
        </motion.button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-neon-300" />
          Email verification required before dashboard access.
        </div>

        <div className="pt-2">
          <p className="text-xs uppercase tracking-widest text-slate-400">or sign up with</p>
          <div className="mt-3 space-y-3">
            <SocialAuthButton label="Continue with Google" onClick={() => {}} icon={null} />
          </div>
        </div>
      </div>
    </form>
  )
}


