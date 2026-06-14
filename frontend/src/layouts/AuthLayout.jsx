import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen cyber-bg">
      <Outlet />
    </div>
  )
}

