import { useEffect, useState } from 'react'

export default function AdminCustomStrategyPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/custom-strategy/admin')
        const data = await res.json().catch(() => ({}))
        if (!res.ok || data?.ok === false) {
          throw new Error(data?.error || 'Failed to load')
        }
        if (mounted) {
          setItems(Array.isArray(data?.requests) ? data.requests : [])
          setError('')
        }
      } catch (e) {
        if (mounted) {
          setError(e?.message || 'Failed to load requests')
          setItems([])
        }
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="pt-24 pb-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Custom Strategy Requests</h1>
        <p className="text-slate-300 mt-2 text-sm sm:text-base">
          Submitted requests for strategy customization.
        </p>

        {loading ? (
          <div className="mt-8 text-neon-200 font-semibold">Loading...</div>
        ) : error ? (
          <div className="mt-8 text-red-300 font-semibold">{error}</div>
        ) : null}

        {!loading && !error ? (
          <div className="mt-6 border border-neon-500/15 bg-black/20 backdrop-blur rounded-3xl overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-5 py-3 text-xs font-bold text-neon-200 border-b border-neon-500/15">
              <div className="col-span-2">Date/Time</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Full Name</div>
              <div className="col-span-3">Email</div>
              <div className="col-span-3">Broker</div>
            </div>

            <div className="divide-y divide-neon-500/10">
              {items.length === 0 ? (
                <div className="px-5 py-8 text-slate-300 text-sm">No requests found.</div>
              ) : (
                items.map((it) => (
                  <div
                    key={it.id}
                    className="grid grid-cols-12 gap-2 px-5 py-4 text-sm items-start hover:bg-white/5 transition-colors"
                  >
                    <div className="col-span-2 text-slate-200 font-semibold">{it.submitted_at}</div>
                    <div className="col-span-2">
                      <span className="px-3 py-1 rounded-full border border-neon-500/20 bg-black/30 text-neon-100">
                        {it.status}
                      </span>
                    </div>
                    <div className="col-span-2 text-slate-200 font-semibold">{it.full_name}</div>
                    <div className="col-span-3 text-slate-300 truncate">{it.email}</div>
                    <div className="col-span-3 text-slate-300 truncate">{it.broker_name}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

