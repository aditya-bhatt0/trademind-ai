import { motion } from 'framer-motion'
import { Bot, ShieldCheck, Sparkles, Zap, Shield } from 'lucide-react'

function FeaturePill({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-neon-500/15 bg-black/20 px-4 py-3">
      <Icon className="w-4 h-4 text-neon-300" />
      <p className="text-sm font-semibold text-slate-200">{label}</p>
    </div>
  )
}

function FloatingCard({ title, value, tone = 'neon' }) {
  const toneCls =
    tone === 'emerald'
      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200'
      : 'border-neon-500/20 bg-neon-500/10 text-neon-200'

  return (
    <motion.div
      className="absolute rounded-2xl border border-slate-700/40 bg-black/20 p-4 shadow-[0_0_30px_rgba(168,85,247,0.18)] backdrop-blur"
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{title}</p>
          <p className="mt-2 text-sm font-semibold text-slate-200">{value}</p>
        </div>
        <div className={`text-xs px-3 py-1 rounded-full border ${toneCls} font-semibold`}>LIVE</div>
      </div>
    </motion.div>
  )
}

export default function AuthHero() {
  return (
    <div className="self-center">
      <div className="glass rounded-3xl p-6 sm:p-8 glow-border shadow-neon h-full">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">AI Trading Console</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold leading-tight">Smarter Algorithms. Stronger Results.</h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300">
              Join TradeMind AI and experience the future of algorithmic trading with intelligence, precision, and automation.
            </p>
          </div>
        </div>

        {/* FUTURISTIC AI ROBOT HERO (CSS + Motion composition, no stock images) */}
        <div className="mt-6 relative">
          {/* Cinematic glows */}
          <div className="absolute -top-14 left-1/2 -translate-x-1/2 w-[320px] h-[320px] rounded-full bg-neon-500/10 blur-3xl" />
          <div className="absolute -left-20 top-24 w-[220px] h-[220px] rounded-full bg-purple-500/10 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative rounded-[28px] border border-neon-500/20 bg-black/20 p-6 overflow-hidden"
          >
            {/* Robot stage */}
            <div className="relative h-[340px]">
              {/* Robot base shadow */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-10 w-[240px] h-[40px] bg-purple-500/10 blur-2xl" />

              {/* Robot body */}
              <div className="absolute left-1/2 -translate-x-1/2 top-10 w-[220px]">
                <div className="relative">
                  {/* Outer shell */}
                  <div className="absolute inset-0 rounded-[34px] bg-gradient-to-b from-neon-500/20 via-black/40 to-black/30 border border-neon-500/25" />

                  {/* Glass core */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-8 w-[160px] h-[180px] rounded-[28px] bg-black/35 border border-neon-500/25 backdrop-blur" />

                  {/* Neon visor */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-24 w-[150px] h-[42px] rounded-[18px] bg-neon-500/10 border border-neon-500/35 flex items-center justify-center">
                    <div className="w-[110px] h-[10px] rounded-full bg-neon-500/70 shadow-[0_0_26px_rgba(168,85,247,0.45)]" />
                  </div>

                  {/* Side fins */}
                  <div className="absolute -left-4 top-40 w-10 h-28 rounded-2xl bg-neon-500/10 border border-neon-500/25" />
                  <div className="absolute -right-4 top-40 w-10 h-28 rounded-2xl bg-neon-500/10 border border-neon-500/25" />

                  {/* Robot head */}
                  <div className="absolute left-1/2 -translate-x-1/2 -top-6 w-[180px]">
                    <div className="relative rounded-[28px] bg-gradient-to-b from-neon-500/25 via-black/30 to-black/20 border border-neon-500/25 p-5">
                      <div className="flex items-center gap-4 justify-center">
                        <div className="w-6 h-6 rounded-full bg-neon-500/60 shadow-[0_0_24px_rgba(168,85,247,0.55)]" />
                        <div className="w-6 h-6 rounded-full bg-neon-500/60 shadow-[0_0_24px_rgba(168,85,247,0.55)]" />
                      </div>
                      <div className="mt-4 w-full h-2 rounded-full bg-neon-500/30" />
                    </div>
                  </div>

                  {/* Circuit lines */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute left-6 top-28 w-24 h-px bg-neon-500/35" />
                    <div className="absolute left-6 top-48 w-36 h-px bg-neon-500/25" />
                    <div className="absolute right-6 top-36 w-24 h-px bg-neon-500/25" />
                    <div className="absolute right-6 top-56 w-36 h-px bg-neon-500/20" />
                    <div className="absolute left-1/2 -translate-x-1/2 top-74 w-10 h-10 rounded-full bg-neon-500/10 border border-neon-500/25" />
                  </div>
                </div>
              </div>

              {/* Floating dashboard panels around robot */}
              <FloatingCard title="Execution" value="STABLE" tone="neon" />
              <FloatingCard title="Risk Gate" value="ARMED" tone="emerald" />

              <motion.div
                className="absolute left-6 top-10 rounded-2xl border border-neon-500/20 bg-black/20 p-4 backdrop-blur"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
              >
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Strategy Status</p>
                <p className="mt-2 text-sm font-semibold text-slate-200">Primary: LIVE</p>
                <div className="mt-3 h-12 rounded-xl border border-slate-700/40 bg-black/20 flex items-end p-3 gap-2">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-[6px] bg-neon-500/30 rounded-md shadow-[0_0_22px_rgba(168,85,247,0.2)]"
                      initial={{ height: 8 }}
                      animate={{ height: 8 + ((i % 5) + 1) * 7 }}
                      transition={{ duration: 0.6, delay: i * 0.02, ease: 'easeOut' }}
                    />
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="absolute right-6 top-24 rounded-2xl border border-slate-700/40 bg-black/20 p-4 backdrop-blur"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
              >
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Performance</p>
                <p className="mt-2 text-sm font-semibold text-slate-200">+12.4% (Sim)</p>
                <div className="mt-4 rounded-xl border border-neon-500/15 bg-gradient-to-b from-neon-500/10 to-transparent p-3">
                  <div className="h-2 rounded-full bg-neon-500/30">
                    <div className="h-2 rounded-full bg-neon-500/70 w-[68%] shadow-[0_0_28px_rgba(168,85,247,0.35)]" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>Goal</span>
                    <span>68%</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute left-10 bottom-8 rounded-2xl border border-slate-700/40 bg-black/20 p-4 backdrop-blur"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 }}
              >
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-neon-200" />
                  <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">AI Kernel</p>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  Advanced AI-powered trading infrastructure.
                </p>
              </motion.div>
            </div>

            {/* Callouts under robot */}
            <div className="relative z-10 mt-3">
              <div className="mt-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FeaturePill icon={Sparkles} label="AI-Powered Strategies" />
                <FeaturePill icon={Zap} label="Real-Time Execution" />
                <FeaturePill icon={ShieldCheck} label="Secure & Reliable" />
                <FeaturePill icon={Shield} label="TrustAction Scan" />
              </div>

              <div className="mt-4 rounded-2xl border border-neon-500/15 bg-black/20 p-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-neon-300" />
                  <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">TrustAction</p>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  Scan code for security risks and vulnerabilities — prioritize safe execution paths and deterministic logging.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Secure Platform</p>
            <p className="mt-2 text-sm font-semibold">Encrypted operator workflow</p>
          </div>
          <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-4">
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Cloud Technology</p>
            <p className="mt-2 text-sm font-semibold">Scalable execution infrastructure</p>
          </div>
          <div className="rounded-2xl border border-neon-500/15 bg-black/20 p-4 sm:col-span-2">
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">24/7 Support</p>
            <p className="mt-2 text-sm font-semibold">Operational coverage for trading teams</p>
          </div>
        </div>
      </div>
    </div>
  )
}


