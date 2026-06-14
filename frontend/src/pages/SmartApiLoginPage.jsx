import { useMemo, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'

export default function SmartApiLoginPage() {
  const navigate = useNavigate()

  const [clientCode, setClientCode] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [busy, setBusy] = useState(false)

  const canSubmit = useMemo(() => {
    return !!clientCode && !!password && !!otp
  }, [clientCode, password, otp])

  const submit = async () => {
    console.log('[FRONTEND LOGIN CLICK] submit() invoked', { canSubmit, busy: busy, clientCode: clientCode?.slice?.(0, 5) })
    if (!canSubmit) {
      console.log('[FRONTEND LOGIN CLICK] early return: canSubmit=false')
      return
    }

    setBusy(true)
    try {
      const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
      console.log('[CALLING BACKEND LOGIN API]', { url: `${API_BASE}/api/smartapi/login` })

      console.log('[CALLING BACKEND LOGIN API]', { url: `${API_BASE}/api/smartapi/login` })
      const res = await fetch(`${API_BASE}/api/smartapi/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientCode, password, otp }),
      })

      console.log('[LOGIN RESPONSE]', { ok: res.ok, status: res.status })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'SmartAPI login failed')
      }

      toast.success('SmartAPI connected. Market feed starting...')
      navigate('/dashboard')
    } catch (e) {
      toast.error(e?.message || 'SmartAPI login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen cyber-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md glass rounded-3xl p-6 glow-border shadow-neon">
        <h1 className="text-2xl font-bold text-neon-100">SmartAPI Connection</h1>
        <p className="mt-2 text-sm text-slate-300">
          Connect to Angel One SmartAPI to stream live market data.
        </p>

        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-300">Client Code</span>
            <input
              value={clientCode}
              onChange={(e) => setClientCode(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 outline-none text-sm"
              placeholder="eg. AB1234"
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-300">Password</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="mt-2 w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 outline-none text-sm"
              placeholder="••••••••"
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-300">OTP</span>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3 outline-none text-sm"
              placeholder="eg. 123456"
              required
            />
          </label>

          <button
            onClick={submit}
            disabled={!canSubmit || busy}
            className="w-full mt-2 rounded-2xl bg-neon-500/15 border border-neon-500/40 px-4 py-3 text-sm font-semibold text-neon-200 hover:bg-neon-500/20 transition-all shadow-[0_0_45px_rgba(168,85,247,0.22)] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {busy ? 'Connecting…' : 'Connect to SmartAPI'}
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Note: SmartAPI credentials are used only to create your market data session.
        </p>
      </div>
    </div>
  )
}

