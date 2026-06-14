export default function ChartShell({ title, subtitle, children, right }) {
  return (
    <div className="glass rounded-3xl p-5 glow-border">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">{title}</p>
          {subtitle ? <p className="mt-2 text-sm text-slate-300">{subtitle}</p> : null}
        </div>
        {right ? <div className="flex-shrink-0">{right}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

