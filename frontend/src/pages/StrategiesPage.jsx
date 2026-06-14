import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import TradingDashboardPage from './TradingDashboardPage'

export default function StrategiesPage() {
  const navigate = useNavigate()
  const { user, isVerified, isAuthenticated, loading } = useAuth()


  // Marketing/route wrapper: if not authed, redirect into auth.
  useEffect(() => {
    if (window.location.hash) window.location.hash = ''
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center cyber-bg">
        <div className="w-12 h-12 rounded-full border border-neon-500/30 border-t-neon-500/90 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" replace />
  }

  if (!isVerified) {
    return <Navigate to="/auth" replace state={{ needsVerification: true }} />
  }

  // Authenticated + verified: show existing strategies UI.
  return (
    <div className="pt-24 pb-10 px-4 sm:px-6 overflow-x-hidden w-full">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-6 flex items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Strategies</h1>
            <p className="text-slate-300 mt-2 text-sm sm:text-base">
              Execute and manage your strategies. Customize your requirements anytime.
            </p>
          </div>

          <button
            onClick={() => navigate('/custom-strategy')}
            className="shrink-0 px-5 py-3 rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_45px_rgba(168,85,247,0.25)] hover:brightness-110 transition-all"
          >
            Customize Your Strategy
          </button>
        </div>

        {/* Keep existing strategy cards UI unchanged (TradingDashboardPage). */}
        <TradingDashboardPage />
      </div>
    </div>
  )
}


