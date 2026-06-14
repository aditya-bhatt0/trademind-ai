import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

import ProtectedRoute from './components/auth/ProtectedRoute'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const SmartApiLoginPage = lazy(() => import('./pages/SmartApiLoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const MarketsPage = lazy(() => import('./pages/MarketsPage'))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'))
const VpsPage = lazy(() => import('./pages/VpsPage'))
const LogsPage = lazy(() => import('./pages/LogsPage'))
const CommunityPage = lazy(() => import('./pages/CommunityPage'))
const SignalsPage = lazy(() => import('./pages/SignalsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const BrokersPage = lazy(() => import('./pages/BrokersPage'))

const LandingPage = lazy(() => import('./pages/LandingPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'))
const StrategiesPage = lazy(() => import('./pages/StrategiesPage'))
const AdminPaymentsPage = lazy(() => import('./pages/AdminPaymentsPage'))
const CustomStrategyPage = lazy(() => import('./pages/CustomStrategyPage'))
const AdminCustomStrategyPage = lazy(() => import('./pages/AdminCustomStrategyPage'))

const Loader = () => (

  <div className="min-h-screen flex items-center justify-center cyber-bg">
    <div className="w-12 h-12 rounded-full border border-neon-500/30 border-t-neon-500/90 animate-spin" />
  </div>
)

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>

          {/* Auth: isolated fullscreen experience */}
          <Route element={<AuthLayout />}>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/smartapi" element={<SmartApiLoginPage />} />
          </Route>

          {/* Public marketing pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/resources" element={<ResourcesPage />} />

          {/* Main platform (protected) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/strategies" element={<StrategiesPage />} />
              <Route path="/markets" element={<MarketsPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/vps" element={<VpsPage />} />
              <Route path="/logs" element={<LogsPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/signals" element={<SignalsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/brokers" element={<BrokersPage />} />
              <Route path="/admin/payments" element={<AdminPaymentsPage />} />
              <Route path="/custom-strategy" element={<CustomStrategyPage />} />
              <Route path="/admin/custom-strategy" element={<AdminCustomStrategyPage />} />

            </Route>
          </Route>

        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}





