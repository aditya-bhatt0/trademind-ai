import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import SearchBar from './SearchBar'
import MobileMenu from './MobileMenu'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', subLabel: 'Overview' },
  { href: '/strategies', label: 'Strategies', subLabel: 'Execution' },
  { href: '/markets', label: 'Markets', subLabel: 'Live' },
  { href: '/brokers', label: 'Brokers', subLabel: 'Connections' },
  { href: '/portfolio', label: 'Portfolio', subLabel: 'Holdings' },
  { href: '/vps', label: 'VPS', subLabel: 'Infrastructure' },
  { href: '/logs', label: 'Logs', subLabel: 'Trace' },
  { href: '/community', label: 'Community', subLabel: 'Signals' },
  { href: '/signals', label: 'AI Signals', subLabel: 'Generated' },
  { href: '/pricing', label: 'Subscription', subLabel: 'Plans' },
  { href: '/settings', label: 'Settings', subLabel: 'Control' },
]

export default function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout, authLoading } = useAuth()


  const [q, setQ] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const activePath = useMemo(() => {
    // normalize trailing slashes
    if (pathname.endsWith('/') && pathname !== '/') return pathname.slice(0, -1)
    return pathname
  }, [pathname])

  useEffect(() => {
    const onKey = (e) => {
      const isMac = navigator.platform.toLowerCase().includes('mac')
      const mod = isMac ? e.metaKey : e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        // focus search input
        const el = document.querySelector('input[placeholder="Search…"]')
        el?.focus?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const desktopItems = NAV_ITEMS.filter((x) => x.href !== '/brokers')

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="backdrop-blur bg-[#05060a]/60 border-b border-neon-500/10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center gap-4">
            {/* Left */}
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-neon-500/15 border border-neon-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.22)]">
                <span className="text-neon-300 font-extrabold tracking-tight">TM</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-neon-300 uppercase tracking-widest font-semibold">TRADEMIND</p>
                <p className="text-base font-bold leading-tight">AI</p>
              </div>
            </Link>

            {/* Center */}
            <div className="hidden lg:block flex-1">
              <SearchBar
                value={q}
                onChange={setQ}
                placeholder="Search markets, strategies, logs…"
                onSubmit={() => {
                  // placeholder UX
                  setMobileOpen(false)
                }}
              />
            </div>

            {/* Right desktop links */}
            <nav className="hidden xl:flex items-center gap-1">
              {desktopItems.map((it) => {
                const active = it.href === activePath
                return (
                  <Link
                    key={it.href}
                    to={it.href}
                    className={`px-3 py-2 rounded-xl border transition-all text-sm font-semibold ${
                      active
                        ? 'bg-neon-500/12 border-neon-500/35 shadow-[0_0_35px_rgba(168,85,247,0.25)] text-neon-200'
                        : 'bg-black/10 border-transparent hover:bg-black/25 hover:border-neon-500/15 text-slate-200'
                    }`}
                  >
                    {it.label}
                  </Link>
                )
              })}
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-2 ml-auto">
              <button className="hidden sm:inline-flex p-2.5 rounded-2xl bg-black/30 border border-neon-500/15 hover:bg-black/45 transition-all">
                <Bell className="w-4 h-4 text-neon-200" />
              </button>

              {/* Auth-aware top-right */}
              {!user ? (
                <button
                  onClick={() => navigate('/auth')}
                  className="px-3 py-2 rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_45px_rgba(168,85,247,0.25)] hover:brightness-110 transition-all"
                >
                  Get started
                </button>
              ) : (
                <div className="relative" style={{ zIndex: 60 }}>
                  <button
                    onClick={() => navigate('/smartapi')}
                    className="mb-2 w-full px-3 py-2 rounded-2xl bg-neon-500/10 border border-neon-500/25 text-neon-100 text-sm font-extrabold hover:bg-neon-500/15 transition-all"
                  >
                    SmartAPI Connect
                  </button>

                  {/* compact trigger */}
                  <button
                    type="button"
                    className="flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2 hover:bg-black/45 transition-all max-w-[240px]"
                    onClick={() => {
                      const el = document.getElementById('tm-profile-dropdown')
                      if (el) el.classList.toggle('hidden')
                    }}
                    aria-label="Open profile menu"
                  >
                    <div className="w-9 h-9 rounded-2xl border border-neon-500/20 bg-neon-500/10 flex items-center justify-center shadow-[0_0_35px_rgba(168,85,247,0.18)] flex-shrink-0">
                      <span className="text-neon-200 font-extrabold">{(user?.email || user?.displayName || 'U').trim()[0]?.toUpperCase()}</span>
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-sm font-semibold text-neon-100 truncate max-w-[140px]">{(user?.email || user?.displayName || 'Operator').split('@')[0]}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[180px]">{user?.email || 'User'}</p>
                    </div>
                  </button>

                  {/* dropdown (hidden by default; shown on click) */}
                  <div
                    id="tm-profile-dropdown"
                    className="hidden absolute right-0 top-[calc(100%+8px)] rounded-3xl border border-neon-500/15 bg-black/40 backdrop-blur shadow-[0_0_65px_rgba(168,85,247,0.12)] overflow-hidden w-auto max-w-[calc(100vw-2rem)]"
                  >
                    <div className="px-4 py-3 border-b border-neon-500/10">
                      <p className="text-sm font-semibold text-neon-100 max-w-[220px] truncate">{(user?.email || user?.displayName || 'Operator').split('@')[0]}</p>
                      <p className="text-xs text-slate-400 max-w-[260px] truncate">{user?.email || 'User'}</p>
                    </div>

                    <div className="p-2">
                      <button
                        onClick={() => {
                          navigate('/dashboard')
                          document.getElementById('tm-profile-dropdown')?.classList.add('hidden')
                        }}
                        className="w-full text-left px-3 py-2 rounded-2xl hover:bg-black/40 transition-all"
                      >
                        <div className="text-sm font-semibold text-neon-100">Dashboard</div>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/settings')
                          document.getElementById('tm-profile-dropdown')?.classList.add('hidden')
                        }}
                        className="w-full text-left px-3 py-2 rounded-2xl hover:bg-black/40 transition-all"
                      >
                        <div className="text-sm font-semibold text-neon-100">Profile</div>
                      </button>

                      <button
                        onClick={async () => {
                          try {
                            await logout()
                          } finally {
                            document.getElementById('tm-profile-dropdown')?.classList.add('hidden')
                            navigate('/')
                          }
                        }}

                        disabled={authLoading}
                        className="w-full text-left px-3 py-2 rounded-2xl hover:bg-black/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        <div className="text-sm font-semibold text-neon-200">Logout</div>
                      </button>
                    </div>
                  </div>
                </div>
              )}



              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="xl:hidden p-2.5 rounded-2xl bg-black/30 border border-neon-500/15 hover:bg-black/45 transition-all"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5 text-neon-200" />
              </button>

            </div>
          </div>

          {/* Mobile Search */}
          <div className="lg:hidden mt-3">
            <SearchBar value={q} onChange={setQ} placeholder="Search…" />
          </div>

          <AnimatePresence>
            <MobileMenu
              open={mobileOpen}
              onClose={() => setMobileOpen(false)}
              items={NAV_ITEMS}
              activePath={activePath}
            />
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

