import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ResourcesPage() {
  const navigate = useNavigate()

  useEffect(() => {
    if (window.location.hash) window.location.hash = ''
  }, [])

  return (
    <div className="min-h-screen cyber-bg">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-[90px] pb-12">
        <div className="glass rounded-3xl p-6 sm:p-8 glow-border border border-neon-500/10 shadow-[0_0_70px_rgba(168,85,247,0.12)]">
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Resources</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold leading-tight">Operational intelligence for verified operators</h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-3xl">
            Premium execution insights, performance notes, and strategy execution guidance — all within authenticated access.
          </p>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[{
              title: 'Execution Notes',
              desc: 'Latency, stability, and risk gate explanations designed for operators.',
            }, {
              title: 'Strategy Playbooks',
              desc: 'How to run, tune, and validate strategies using execution-grade UI.',
            }, {
              title: 'Monitoring Guides',
              desc: 'VPS log sync patterns, sanity checks, and operational workflows.',
            }].map((c) => (
              <div key={c.title} className="rounded-3xl border border-neon-500/15 bg-black/20 p-6 shadow-[0_0_45px_rgba(168,85,247,0.08)]">
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{c.title}</p>
                <p className="mt-3 text-sm font-semibold text-slate-200">{c.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-neon-500/10 bg-black/20 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Get verified access</p>
                <p className="mt-2 text-sm text-slate-300">Log in, verify your email, and enter the platform console.</p>
              </div>
              <button
                onClick={() => navigate('/auth')}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm sm:text-base font-extrabold shadow-[0_0_55px_rgba(168,85,247,0.30)] hover:brightness-110 transition-all"
              >
                Get started
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

