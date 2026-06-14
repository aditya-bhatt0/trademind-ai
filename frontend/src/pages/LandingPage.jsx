import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Gauge, ShieldCheck, Sparkles, Zap } from 'lucide-react'

const NeonWave = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-neon-500/10 blur-3xl" />
      <div className="absolute top-[-120px] left-[-120px] w-[560px] h-[560px] rounded-full bg-purple-500/10 blur-3xl" />
      <div className="absolute bottom-[-160px] right-[-120px] w-[620px] h-[620px] rounded-full bg-neon-500/10 blur-3xl" />

      <div className="absolute left-[-10%] top-[25%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-neon-500/40 to-transparent rotate-[-12deg]" />
      <div className="absolute left-[-10%] top-[55%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-purple-500/40 to-transparent rotate-[10deg]" />

      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-neon-300/60 shadow-[0_0_20px_rgba(168,85,247,0.35)]"
          style={{
            left: `${(i * 7) % 100}%`,
            top: `${(i * 11) % 70}%`,
          }}
          animate={{ y: [0, -18, 0], opacity: [0.2, 0.9, 0.25] }}
          transition={{ duration: 2.6 + i * 0.07, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

const CardFrame = ({ children, glow = true, className = '' }) => {
  return (
    <div
      className={
        'relative rounded-2xl border border-neon-500/15 bg-black/20 backdrop-blur ' +
        (glow ? 'shadow-[0_0_45px_rgba(168,85,247,0.18)] ' : 'shadow-none ') +
        className
      }
    >
      <div className="absolute inset-0 rounded-2xl pointer-events-none bg-gradient-to-b from-neon-500/10 via-transparent to-transparent" />
      <div className="relative p-4">{children}</div>
    </div>
  )
}

const MiniSparkline = ({ tone = 'neon' }) => {
  const stroke = tone === 'emerald' ? 'rgba(74,222,128,0.85)' : 'rgba(168,85,247,0.92)'
  const fill = tone === 'emerald' ? 'rgba(74,222,128,0.18)' : 'rgba(168,85,247,0.18)'

  return (
    <svg viewBox="0 0 120 34" className="w-full h-9">
      <path d="M0,26 C12,22 20,10 32,12 C45,15 53,26 66,22 C80,17 88,9 100,10 C109,11 116,15 120,16 L120,34 L0,34 Z" fill={fill} />
      <path
        d="M0,26 C12,22 20,10 32,12 C45,15 53,26 66,22 C80,17 88,9 100,10 C109,11 116,15 120,16"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="100" cy="10" r="3" fill={stroke} />
    </svg>
  )
}

const HoloGlobeHero = () => {
  const Widget = ({ style, title, value }) => (
    <motion.div
      style={style}
      className="absolute rounded-2xl border border-neon-500/20 bg-black/30 backdrop-blur shadow-[0_0_55px_rgba(168,85,247,0.18)]"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: [0, -6, 0], scale: [1, 1.02, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="relative overflow-hidden rounded-2xl p-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.25),transparent_60%)]" />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-[0.18em] text-neon-200/90 font-semibold">{title}</p>
          <p className="mt-2 text-xl font-extrabold text-white">{value}</p>
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="relative mx-auto w-[520px] max-w-full h-[520px] flex items-center justify-center">
      <motion.div
        className="absolute inset-0 rounded-[32px] bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.18),transparent_55%)]"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="relative w-[420px] h-[420px]"
        initial={{ rotate: -8 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute inset-0 rounded-full border border-neon-500/15 bg-[radial-gradient(circle_at_50%_45%,rgba(168,85,247,0.45),rgba(0,0,0,0.2)_55%,rgba(0,0,0,0.0)_70%)] shadow-[0_0_90px_rgba(168,85,247,0.18)]" />
        <div className="absolute inset-0 rounded-full border border-neon-500/20" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.28),transparent_55%)]" />

        <svg className="absolute inset-0" viewBox="0 0 500 500" fill="none">
          <ellipse cx="250" cy="250" rx="205" ry="90" stroke="rgba(168,85,247,0.35)" strokeWidth="1" />
          <ellipse cx="250" cy="250" rx="225" ry="110" stroke="rgba(168,85,247,0.18)" strokeWidth="1" strokeDasharray="6 8" />
          <ellipse cx="250" cy="250" rx="240" ry="100" stroke="rgba(74,222,128,0.10)" strokeWidth="1" strokeDasharray="2 10" />
        </svg>

        {[
          [90, 250, 380, 170],
          [130, 320, 350, 360],
          [210, 120, 320, 300],
          [170, 190, 330, 280],
        ].map(([x1, y1, x2, y2], i) => (
          <motion.div
            key={i}
            className="absolute left-0 top-0 w-full h-full"
            initial={{ opacity: 0.1 }}
            animate={{ opacity: [0.15, 0.6, 0.15] }}
            transition={{ duration: 2.6 + i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg className="absolute inset-0" viewBox="0 0 500 500" fill="none">
              <path d={`M ${x1} ${y1} Q 250 250 ${x2} ${y2}`} stroke="rgba(168,85,247,0.35)" strokeWidth="1" strokeDasharray="6 8" />
            </svg>
          </motion.div>
        ))}

        <svg className="absolute inset-0" viewBox="0 0 500 500">
          <defs>
            <radialGradient id="dotGlow" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="rgba(168,85,247,0.55)" />
              <stop offset="55%" stopColor="rgba(168,85,247,0.18)" />
              <stop offset="100%" stopColor="rgba(168,85,247,0)" />
            </radialGradient>
          </defs>
          <circle cx="250" cy="250" r="200" fill="rgba(0,0,0,0.25)" stroke="rgba(168,85,247,0.22)" strokeWidth="1.5" />
          <circle cx="250" cy="250" r="200" fill="url(#dotGlow)" opacity="0.9" />
          {Array.from({ length: 160 }).map((_, i) => {
            const t = i * 9973
            const angle = (t % 360) * (Math.PI / 180)
            const rr = 125 + ((t * 7) % 70)
            const x = 250 + Math.cos(angle) * (rr * 0.7)
            const y = 250 + Math.sin(angle) * (rr * 0.45)
            const inCircle = (x - 250) ** 2 + (y - 250) ** 2 <= 200 ** 2
            if (!inCircle) return null
            const opacity = 0.12 + ((t % 100) / 100) * 0.6
            const r = 0.9 + ((t % 10) / 10) * 1.6
            return <circle key={i} cx={x} cy={y} r={r} fill={`rgba(168,85,247,${opacity})`} />
          })}
        </svg>

        {Array.from({ length: 18 }).map((_, i) => {
          const left = 25 + (i * 37) % 60
          const top = 22 + (i * 29) % 60
          return (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-neon-300/60 shadow-[0_0_18px_rgba(168,85,247,0.35)]"
              style={{ left: `${left}%`, top: `${top}%` }}
              animate={{ y: [0, -18, 0], opacity: [0.15, 0.85, 0.2] }}
              transition={{ duration: 2.6 + i * 0.07, repeat: Infinity, ease: 'easeInOut' }}
            />
          )
        })}
      </motion.div>

      <Widget style={{ left: 0, top: 32 }} title="GLOBAL MARKETS" value="24/7 COVERAGE" />
      <Widget style={{ right: 0, top: 54 }} title="AI ALGO NETWORK" value="ACTIVE" />
      <Widget style={{ left: -4, top: '50%', transform: 'translateY(-50%)' }} title="TRADES EXECUTED" value="12.68M+" />
      <Widget style={{ right: -6, top: '56%', transform: 'translateY(-50%)' }} title="LATENCY" value="< 20ms" />
      <Widget style={{ left: '50%', transform: 'translateX(-50%)', bottom: 18 }} title="CONNECTED EXCHANGES" value="32+" />
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()

  const nav = useMemo(
    () => [
      { label: 'Features', href: '#features' },
      { label: 'Strategies', href: '#strategies' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'About', href: '/about' },
      { label: 'Resources', href: '/resources' },
    ],
    []
  )

  return (
    <div className="min-h-screen cyber-bg">
      <header className="fixed top-0 left-0 right-0 z-50">
        <div className="backdrop-blur bg-[#05060a]/70 border-b border-neon-500/10">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-neon-500/15 border border-neon-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.22)]">
                  <span className="text-neon-300 font-extrabold tracking-tight">TM</span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs text-neon-300 uppercase tracking-widest font-semibold">TRADEMIND</p>
                  <p className="text-base font-bold leading-tight">AI</p>
                </div>
              </Link>

              <nav className="hidden lg:flex items-center gap-2 ml-6">
                {nav.map((it) => (
                  <a
                    key={it.label}
                    href={it.href}
                    className="px-3 py-2 rounded-xl border border-transparent text-sm font-semibold text-slate-200 hover:bg-black/25 hover:border-neon-500/15 transition-all"
                  >
                    {it.label}
                  </a>
                ))}
              </nav>

              <div className="flex-1" />

              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2">
                  <span className="text-xs text-slate-300 font-semibold">Language</span>
                  <span className="text-xs text-neon-200 font-semibold">EN</span>
                </div>

                <button
                  onClick={() => navigate('/auth')}
                  className="px-3 py-2 rounded-xl border border-neon-500/15 bg-black/20 text-slate-200 text-sm font-semibold hover:bg-black/30 hover:border-neon-500/25 transition-all"
                >
                  Sign In
                </button>

                <button
                  onClick={() => navigate('/pricing')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_45px_rgba(168,85,247,0.25)] hover:brightness-110 transition-all"
                >
                  GET STARTED
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="pt-[76px]">
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 sm:py-14">

          {/* Pricing anchor (required for /#pricing) */}
          <div id="pricing" className="pt-6 sm:pt-10" />


          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 sm:gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-2 shadow-[0_0_28px_rgba(168,85,247,0.12)]">
                <Sparkles className="w-4 h-4 text-neon-200" />
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Advanced AI Trading Infrastructure</p>
              </div>

              <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold leading-tight">
                Smarter Algorithms.
                <br />
                Stronger Results.
              </h1>

              <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Join TradeMind AI and experience the future of algorithmic trading with intelligence, precision, and automation.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/pricing')}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm sm:text-base font-extrabold shadow-[0_0_55px_rgba(168,85,247,0.30)] hover:brightness-110 transition-all"
                >
                  Get Started
                </button>
                <button
                  onClick={() => navigate('/auth')}
                  className="px-5 py-3 rounded-2xl bg-black/20 border border-neon-500/15 text-slate-200 text-sm sm:text-base font-semibold hover:bg-black/30 hover:border-neon-500/25 transition-all"
                >
                  Sign In
                </button>
              </div>

              <div id="features" className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { icon: Sparkles, label: 'AI-Powered Strategies' },
                  { icon: Zap, label: 'Real-Time Execution' },
                  { icon: ShieldCheck, label: 'Secure & Reliable' },
                ].map((x) => (
                  <div key={x.label} className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
                    <x.icon className="w-5 h-5 text-neon-200" />
                    <p className="mt-3 text-sm font-semibold text-slate-200">{x.label}</p>
                  </div>
                ))}
              </div>

              <div id="strategies" className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { title: 'Risk-Gated Automation', desc: 'Policy-driven execution to protect your edge.' },
                  { title: 'Low-Latency Orchestration', desc: 'Keep signals in sync with live market moves.' },
                  { title: 'Verified Operator Access', desc: 'Firebase auth + email verification before dashboard.' },
                ].map((c) => (
                  <div key={c.title} className="rounded-2xl border border-neon-500/15 bg-black/20 p-5 glow-border">
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{c.title}</p>
                    <p className="mt-2 text-sm font-semibold text-slate-200">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden lg:block relative min-h-[520px]">
              <HoloGlobeHero />
            </div>
          </div>

          {/* Marketing content only (no pricing here) */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Secure by Design', desc: 'Encrypted workflows and protected dashboard access.' },
              { title: 'Performance Driven', desc: 'Neon UI + fast interactions for trading operators.' },
            ].map((c) => (
              <div key={c.title} className="rounded-3xl border border-neon-500/15 bg-black/20 p-6 glow-border">
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{c.title}</p>
                <p className="mt-2 text-sm font-semibold text-slate-200">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

