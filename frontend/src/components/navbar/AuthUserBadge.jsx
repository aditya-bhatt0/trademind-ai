import { useMemo } from 'react'
import { ShieldCheck } from 'lucide-react'

export default function AuthUserBadge({ user, isVerified }) {
  const initial = useMemo(() => {
    const email = user?.email || ''
    return email.trim()[0]?.toUpperCase() || 'U'
  }, [user])

  return (
    <div className="hidden md:flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2">
      <div className="w-9 h-9 rounded-2xl border border-neon-500/20 bg-neon-500/10 flex items-center justify-center shadow-[0_0_35px_rgba(168,85,247,0.18)]">
        <span className="text-neon-200 font-extrabold">{initial}</span>
      </div>

      <div className="text-left">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-neon-100">{user?.email || 'Operator'}</p>
          {isVerified ? <ShieldCheck className="w-4 h-4 text-neon-300" /> : null}
        </div>
        <p className="text-xs text-slate-400">{isVerified ? 'Verified Access' : 'Verification Pending'}</p>
      </div>
    </div>
  )
}

