export default function MarketPriceCard({ title, subtitle, value, change, tone = 'neon' }) {
  const toneCls = tone === 'emerald' ? 'text-emerald-200' : tone === 'amber' ? 'text-amber-200' : 'text-neon-200'
  const deltaTone = change >= 0 ? 'text-emerald-200' : 'text-f472b6'

  return (
    <div className="rounded-3xl border border-neon-500/15 bg-black/20 p-4 shadow-[0_0_45px_rgba(168,85,247,0.10)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold truncate">{title}</p>
          <p className="mt-2 text-xs text-slate-400 truncate">{subtitle}</p>
        </div>
        <div className={`text-xs px-3 py-1 rounded-full border border-neon-500/20 bg-black/20 ${deltaTone} font-semibold`}>
          {change >= 0 ? '+' : ''}{change.toFixed(2)}%
        </div>
      </div>
      <div className="mt-3">
        <p className={`text-2xl font-extrabold ${toneCls}`}>${value}</p>
      </div>
    </div>
  )
}

