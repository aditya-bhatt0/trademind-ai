import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute() {
  const location = useLocation()
  const { loading, isAuthenticated, isVerified } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center cyber-bg">
        <div className="w-12 h-12 rounded-full border border-neon-500/30 border-t-neon-500/90 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }

  if (!isVerified) {
    return <Navigate to="/auth" replace state={{ from: location.pathname, needsVerification: true }} />
  }

  return <Outlet />
}

