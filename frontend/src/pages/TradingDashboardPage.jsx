import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import {
  Bell,
  Bot,
  Cpu,
  Gauge,
  Grid3X3,
  HardDrive,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  PocketKnife,
  Search,
  Settings,
  Signal,
  Sliders,
  Terminal,
  Timer,
  User,
  Wrench,
} from 'lucide-react'
import Topbar from '../components/Topbar'

import StrategyCard from '../components/StrategyCard'
import LiveWidgets from '../components/LiveWidgets'
import TerminalPanel from '../components/TerminalPanel'
import { fetchAlgoStatus, startAlgo, stopAlgo } from '../services/algoService'

const STRATEGIES = [
  {
    id: 1,
    name: 'NIFTY Option Buying Strategy',
    subtitle: 'Neon Alpha • Premium Entry',
    description:
      'Automated buying logic optimized for volatility crush and controlled risk windows.',
    highlights: ['Volatility-aware entries', 'Timed risk gates', 'Adaptive hedge sizing'],
    features: ['Smart stop-loss bands', 'Premium decay signals', 'Auto-recalibration'],
  },
  {
    id: 2,
    name: 'NIFTY Option Selling Strategy',
    subtitle: 'Yield Engine • Institutional Edge',
    description:
      'Systematic option selling with dynamic premium targets and drawdown throttles.',
    highlights: ['Premium capture model', 'Exposure caps', 'Execution smoothing'],
    features: ['Market micro-structure filter', 'Greeks monitoring', 'Circuit breakers'],
  },
  {
    id: 3,
    name: 'BANKNIFTY Breakout Strategy',
    subtitle: 'Momentum Protocol • Break & Ride',
    description:
      'Breakout detection across multi-timeframe regimes with fast confirmation and trailing exits.',
    highlights: ['Multi-timeframe confirmation', 'Trail-based exits', 'False-break suppression'],
    features: ['Liquidity-aware stops', 'Session-level tuning', 'Live re-entry checks'],
  },
  {
    id: 4,
    name: 'SENSEX Option Buying Strategy',
    subtitle: 'Cyber Risk • Precision Premium',
    description:
      'Professional entry framework for index options tuned to risk/reward ratios.',
    highlights: ['Risk/reward alignment', 'Adaptive strike selection', 'Execution pacing'],
    features: ['Decay-aware targets', 'Vol regimes', 'Smart hedges'],
  },
  {
    id: 5,
    name: 'Futures & Options Hybrid Strategy',
    subtitle: 'Hedge-Fund Blend • Dual-Leg Ops',
    description:
      'Hybrid futures + options control layer to stabilize returns across market transitions.',
    highlights: ['Dual-leg balancing', 'Regime switches', 'Drawdown damping'],
    features: ['Hedge ratio optimizer', 'Auto roll logic', 'Latency-friendly execution'],
  },
]

export default function TradingDashboardPage() {
  const [activeTab, setActiveTab] = useState('Strategies')
  const [query, setQuery] = useState('')

  const [selectedStrategyId, setSelectedStrategyId] = useState(STRATEGIES[0].id)
  const [algoState, setAlgoState] = useState({
    running: false,
    starting: false,
    message: 'Idle',
  })

  const [contactError, setContactError] = useState('')
  const [contactSuccess, setContactSuccess] = useState('')

  const [contactLoading, setContactLoading] = useState(false)

  // fake live widgets
  const [marketOpen, setMarketOpen] = useState(true)
  const [marketPulse, setMarketPulse] = useState(0)
  const [vpsOnline, setVpsOnline] = useState(true)
  const [cpu, setCpu] = useState(27)
  const [ram, setRam] = useState(38)
  const [pnl, setPnl] = useState(12.4)

  useEffect(() => {
    let t1
    let t2
    const tick = async () => {
      const s = await fetchAlgoStatus()
      setAlgoState(s)
    }

    tick()
    t1 = setInterval(tick, 1500)
    t2 = setInterval(() => {
      // market + system simulation
      setMarketPulse((x) => x + 1)
      setMarketOpen((v) => {
        // flip rarely
        if (Math.random() < 0.02) return !v
        return v
      })
      setVpsOnline((v) => {
        if (Math.random() < 0.015) return !v
        return v
      })
      setCpu((c) => Math.max(3, Math.min(98, c + (Math.random() - 0.5) * 10)))
      setRam((r) => Math.max(5, Math.min(95, r + (Math.random() - 0.5) * 6)))
      setPnl((p) => p + (Math.random() - 0.5) * 2.2)
    }, 1100)

    return () => {
      clearInterval(t1)
      clearInterval(t2)
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return STRATEGIES
    return STRATEGIES.filter((s) => (s.name + ' ' + s.subtitle).toLowerCase().includes(q))
  }, [query])

  const handleStart = async (strategyId) => {
    setSelectedStrategyId(strategyId)
    setAlgoState((s) => ({ ...s, starting: true, message: 'Starting...' }))
    await startAlgo({ strategyId })
    const s = await fetchAlgoStatus()
    setAlgoState(s)
  }

  const handleStop = async () => {
    // TEMP logs to trace UI -> instanceIds -> stopAlgo
    console.log('[STOP CLICK]', { selectedStrategyId })

    // TODO: wire this to the real mapping between strategy/instance.
    // TEMP: trace where the instance-id should come from.

    const selectedStrategy = STRATEGIES.find((s) => s.id === selectedStrategyId) || null

    // These are currently placeholders; we only want to trace what exists.
    // The goal is to find a field somewhere in strategy config that contains the instance id.
    const strategies = STRATEGIES

    // Common instance-id keys to search for on the strategy object (TEMP)
    const instanceIdKeys = ['instanceId', 'ec2InstanceId', 'awsInstanceId', 'serverId', 'vpsInstanceId']
    const instanceIdCandidates = instanceIdKeys.reduce((acc, key) => {
      if (selectedStrategy && Object.prototype.hasOwnProperty.call(selectedStrategy, key)) {
        acc[key] = selectedStrategy[key]
      }
      return acc
    }, {})

    const instanceIds = []

    console.log('[STOP CLICK SELECTED STRATEGY]', { selectedStrategy })
    console.log('[STOP CLICK STRATEGIES]', { strategies })
    console.log('[STOP CLICK INSTANCE-ID CANDIDATES]', { instanceIdCandidates })
    console.log('[STOP CLICK INSTANCE IDS]', { instanceIds })
    console.log('[STOP REQUEST]', { instanceIds })

    setAlgoState((s) => ({ ...s, starting: true, message: 'Stopping...' }))
    await stopAlgo({ instanceIds })

    const s = await fetchAlgoStatus()
    setAlgoState(s)
  }


  return (
    <div className="min-h-screen cyber-bg">
      {/* Main */}
      <div className="w-full">
        <Topbar
          title="Strategies"
          subtitle="Explore our professional trading algorithms"
          query={query}
          setQuery={setQuery}
        />

        <div className="w-full max-w-full mx-auto px-4 sm:px-6 py-6 overflow-x-hidden">
          {/* Execution status strip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4 mb-5 glow-border"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                    algoState.running
                      ? 'border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.25)]'
                      : 'border-neon-500/25 shadow-neon'
                  }`}
                >
                  <Gauge className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">
                    Algo Execution
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{algoState.message}</p>
                    <span
                      className={`inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-full border backdrop-blur ${
                        algoState.running
                          ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                          : 'border-neon-500/20 bg-neon-500/10 text-neon-300'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          algoState.running ? 'bg-emerald-400' : 'bg-neon-400'
                        }`}
                      />
                      {algoState.running ? 'LIVE' : 'STANDBY'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {algoState.running ? (
                  <motion.button
                    onClick={handleStop}
                    whileTap={{ scale: 0.98 }}
                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 font-semibold hover:bg-red-500/15 transition-all shadow-[0_0_40px_rgba(239,68,68,0.18)]"
                  >
                    STOP ALGO
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={() => handleStart(selectedStrategyId)}
                    whileTap={{ scale: 0.98 }}
                    disabled={algoState.starting}
                    className="px-4 py-2.5 rounded-xl bg-neon-500/15 border border-neon-500/40 text-neon-200 font-semibold hover:bg-neon-500/20 transition-all shadow-[0_0_45px_rgba(168,85,247,0.22)] disabled:opacity-60"
                  >
                    {algoState.starting ? 'STARTING...' : 'START ALGO'}
                  </motion.button>
                )}

                <div className="hidden lg:flex items-center gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-neon-300" />
                    VPS Log Sync
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5">
            <div className="space-y-5">
              <LiveWidgets
                marketOpen={marketOpen}
                vpsOnline={vpsOnline}
                cpu={cpu}
                ram={ram}
                pnl={pnl}
                pulse={marketPulse}
              />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">Strategy Cards</p>
                  <h2 className="text-lg font-semibold mt-1">Select a strategy & launch execution</h2>
                </div>
                <div className="text-xs text-slate-400 hidden sm:block">Total: {filtered.length}</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((s) => (
                  <StrategyCard
                    key={s.id}
                    strategy={s}
                    isActive={selectedStrategyId === s.id}
                    algoState={algoState}
                    onSelect={() => setSelectedStrategyId(s.id)}
                    onStart={() => handleStart(s.id)}
                    onStop={handleStop}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <TerminalPanel algoState={algoState} />

              {/* Connect With Us */}
              <div className="rounded-2xl border border-neon-500/15 bg-black/25 backdrop-blur p-4 glow-border">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Connect With Us</h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      To use custom strategy services and advanced automation setup, please connect with us.
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-black/35 border border-neon-500/15 flex items-center justify-center">
                    <span className="text-neon-200 font-bold">✦</span>
                  </div>
                </div>

                <form
                  className="mt-4 grid grid-cols-1 gap-3"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    const emailEl = form.elements.namedItem('email')
                    const phoneEl = form.elements.namedItem('phone_number')
                    const email = (emailEl?.value || '').trim()
                    const phone_number = (phoneEl?.value || '').trim()

                    // Minimal required validation (React state based)
                    if (!email || !phone_number) {
                      setContactError('Please enter both Email and Phone Number.')
                      setContactSuccess('')
                      return
                    }

                    setContactError('')
                    setContactSuccess('')


                    try {
                      const apiBase = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_BASE
                      const res = await fetch(`${apiBase}/api/contact-request`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, phone_number }),
                      })
                      const data = await res.json().catch(() => ({}))
                      if (!res.ok || data?.ok === false) throw new Error(data?.error || 'Failed to submit')

                      // Success message
                      setContactSuccess(
                        'Thank you. We have received your request. Please check your email for further updates. Our team will contact you shortly.'
                      )
                      setContactError('')
                    } catch (err) {
                      setContactError(err?.message || 'Submission failed')
                    }
                  }}
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">Email Address</label>
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="your@email.com"
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-neon-500/20 text-white placeholder:text-slate-500 outline-none focus:border-neon-500/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">Phone Number</label>
                    <input
                      name="phone_number"
                      type="tel"
                      required
                      placeholder="Enter phone number"
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-neon-500/20 text-white placeholder:text-slate-500 outline-none focus:border-neon-500/40"
                    />
                  </div>

                  {contactError ? (
                    <div className="text-red-300 text-sm font-semibold">{contactError}</div>
                  ) : null}

                  {contactSuccess ? (
                    <div className="text-emerald-300 text-sm font-semibold leading-relaxed">{contactSuccess}</div>
                  ) : null}

                  <button
                    type="submit"
                    className="mt-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-neon-500/20 to-purple-500/15 border border-neon-500/35 text-neon-200 font-semibold hover:brightness-110 transition-all shadow-[0_0_45px_rgba(168,85,247,0.18)]"
                  >
                    Submit Request
                  </button>
                </form>
              </div>

              {/* STRATEGY PNL card removed (UI cleanup only) */}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {algoState.running && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
            >
              <div className="glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-neon glow-border">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.35)]" />
                  <span className="text-sm font-semibold">Algo execution running</span>
                </span>
                <span className="text-xs text-slate-300">Monitoring VPS terminal & market signals</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

