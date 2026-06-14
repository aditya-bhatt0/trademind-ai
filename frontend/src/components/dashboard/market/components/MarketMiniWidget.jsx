import ApexLineChart from '../charts/ApexLineChart'

export default function MarketMiniWidget({ title, candles }) {
  const values = (candles || []).slice(-28).map((c) => c.close)
  return (
    <div className="rounded-3xl border border-neon-500/15 bg-black/20 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{title}</p>
          <p className="mt-2 text-xs text-slate-400">Mini trend</p>
        </div>
      </div>
      <div className="mt-3">
        <ApexLineChart values={values} height={110} />
      </div>
    </div>
  )
}

