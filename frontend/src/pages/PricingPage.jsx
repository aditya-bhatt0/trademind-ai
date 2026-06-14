import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PricingPaymentModal from './PricingPaymentModal'

export default function PricingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [activePlan, setActivePlan] = useState(null)


  useEffect(() => {
    // ensure no hash/anchor leftover impacts scrolling
    if (window.location.hash) window.location.hash = ''
  }, [])

  const modalPlan = useMemo(() => {
    if (!activePlan) return null
    return {
      ...activePlan,
      // UI expects ₹ in modal; amounts on pricing page are displayed as $.
      amount: activePlan.amount,
    }
  }, [activePlan])

  return (
    <div className="min-h-screen cyber-bg">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-[90px] pb-12">
        <div className="glass rounded-3xl p-6 sm:p-8 glow-border border border-neon-500/10 shadow-[0_0_70px_rgba(168,85,247,0.12)]">
          <div className="relative overflow-hidden">
            <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[520px] h-[220px] rounded-full bg-neon-500/10 blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-[520px] h-[220px] rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative">
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Pricing</p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold leading-tight">Choose your execution tier</h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-3xl">
                Transparent plans designed for serious market execution. All access is protected with Firebase auth and email verification.
              </p>

              <div className="mt-9 grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Starter */}
                <div className="rounded-3xl border border-neon-500/15 bg-black/20 p-6 shadow-[0_0_45px_rgba(168,85,247,0.08)]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Starter</p>
                    <span className="text-xs px-3 py-1 rounded-full border border-neon-500/20 bg-neon-500/10 text-neon-200 font-semibold">
                      Basic
                    </span>
                  </div>
                  <div className="mt-6">
                    <p className="text-4xl font-extrabold">₹19</p>

                    <p className="mt-1 text-sm text-slate-400">per month</p>
                  </div>

                  <div className="mt-6 space-y-3">
                    {['1 active strategy', 'Standard execution', 'Email alerts'].map((x) => (
                      <div key={x} className="flex items-center gap-2 text-sm text-slate-200">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400/80 shadow-[0_0_20px_rgba(74,222,128,0.35)]" />
                        <span>{x}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (!user) return navigate('/auth')
                      setActivePlan({ name: 'Starter', amount: 19, user_id: user.uid })
                      setPaymentOpen(true)
                    }}
                    className="mt-8 w-full px-4 py-3 rounded-2xl border border-neon-500/15 bg-black/20 hover:bg-black/30 hover:border-neon-500/25 transition-all text-sm font-semibold text-slate-200"
                  >
                    Buy Plan
                  </button>
                </div>

                {/* Pro */}
                <div className="rounded-3xl border border-neon-500/35 bg-gradient-to-b from-neon-500/10 to-purple-500/5 p-7 shadow-[0_0_85px_rgba(168,85,247,0.20)] relative overflow-hidden">
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[180px] rounded-full bg-neon-500/10 blur-3xl" />
                    <div className="absolute bottom-[-80px] left-[-120px] w-[360px] h-[240px] rounded-full bg-purple-500/10 blur-3xl" />
                  </div>

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-widest text-neon-200 font-semibold">Neon Pro</p>
                      <span className="text-xs px-3 py-1 rounded-full border border-neon-500/35 bg-neon-500/15 text-white font-semibold">
                        Popular
                      </span>
                    </div>
                    <div className="mt-6">
                      <p className="text-4xl font-extrabold text-white">₹49</p>

                      <p className="mt-1 text-sm text-slate-300">per month</p>
                    </div>

                    <div className="mt-6 space-y-3">
                      {['Up to 5 active strategies', 'Low-latency execution', 'VPS deployment', 'Verification-ready dashboard'].map((x) => (
                        <div key={x} className="flex items-center gap-2 text-sm text-slate-200">
                          <span className="inline-block w-2 h-2 rounded-full bg-neon-300/90 shadow-[0_0_24px_rgba(168,85,247,0.42)]" />
                          <span>{x}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        if (!user) return navigate('/auth')
                        setActivePlan({ name: 'Neon Pro', amount: 49, user_id: user.uid })
                        setPaymentOpen(true)
                      }}
                      className="mt-8 w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-neon-500/90 to-purple-500/80 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_55px_rgba(168,85,247,0.35)] hover:brightness-110 transition-all"
                    >
                      Buy Plan
                    </button>
                  </div>
                </div>

                {/* Enterprise */}
                <div className="rounded-3xl border border-neon-500/15 bg-black/20 p-6 shadow-[0_0_45px_rgba(168,85,247,0.08)]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Enterprise</p>
                    <span className="text-xs px-3 py-1 rounded-full border border-slate-700/60 bg-black/30 text-slate-200 font-semibold">
                      Team
                    </span>
                  </div>
                  <div className="mt-6">
                    <p className="text-4xl font-extrabold">₹99</p>

                    <p className="mt-1 text-sm text-slate-400">per month</p>
                  </div>

                  <div className="mt-6 space-y-3">
                    {['Unlimited strategies', 'Priority execution SLAs', 'Advanced logging & risk gates'].map((x) => (
                      <div key={x} className="flex items-center gap-2 text-sm text-slate-200">
                        <span className="inline-block w-2 h-2 rounded-full bg-purple-300/80 shadow-[0_0_20px_rgba(168,85,247,0.35)]" />
                        <span>{x}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (!user) return navigate('/auth')
                      setActivePlan({ name: 'Enterprise', amount: 99, user_id: user.uid })
                      setPaymentOpen(true)
                    }}
                    className="mt-8 w-full px-4 py-3 rounded-2xl border border-neon-500/15 bg-black/20 hover:bg-black/30 hover:border-neon-500/25 transition-all text-sm font-semibold text-slate-200"
                  >
                    Buy Plan
                  </button>
                </div>
              </div>

              <div className="mt-10 rounded-3xl border border-neon-500/10 bg-black/20 p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">FAQ</p>
                    <p className="mt-2 text-sm text-slate-300">All plans require email verification and protected dashboard access.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-[520px]">
                    {[
                      { q: 'Is there a free trial?', a: 'No—verification ensures quality access.' },
                      { q: 'Can I switch plans?', a: 'Yes—upgrade/downgrade anytime.' },
                    ].map((item) => (
                      <div key={item.q} className="rounded-2xl border border-neon-500/10 bg-black/20 p-4">
                        <p className="text-sm font-semibold text-neon-100">{item.q}</p>
                        <p className="mt-2 text-xs text-slate-400">{item.a}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PricingPaymentModal
        open={paymentOpen}
        plan={modalPlan}
        onClose={() => {
          setPaymentOpen(false)
          setActivePlan(null)
        }}
      />
    </div>
  )
}


