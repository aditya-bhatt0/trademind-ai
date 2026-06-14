import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'
import { getApiBaseUrl } from '../config/apiBase'

const API_BASE = getApiBaseUrl()


function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString()
}

export default function AdminPaymentsPage() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const canFetch = true

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/payments/admin/pending`)
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to load pending payments')
      setPending(Array.isArray(data?.pending) ? data.pending : [])
    } catch (e) {
      toast.error(e?.message || 'Failed to load pending payments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!canFetch) return
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = useMemo(() => pending.length, [pending])

  const handleAction = async (id, action) => {
    setBusyId(id)
    try {
      const res = await fetch(`${API_BASE}/api/payments/admin/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || `Failed to ${action} payment`)

      toast.success(action === 'approve' ? 'Payment approved' : 'Payment rejected')
      await load()
    } catch (e) {
      toast.error(e?.message || 'Action failed')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="pt-20 pb-10">
      <div className="px-4 sm:px-6 max-w-[1240px] mx-auto">
        <div className="glass rounded-3xl p-6 sm:p-8 glow-border border border-neon-500/10 shadow-[0_0_70px_rgba(168,85,247,0.12)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Admin</p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">Pending Payments</h1>
              <p className="mt-2 text-sm text-slate-300">Manual UPI verification queue</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Pending</div>
              <div className="text-3xl font-extrabold text-neon-200">{total}</div>
            </div>
          </div>

          {loading ? (
            <div className="mt-8 flex items-center justify-center py-10">
              <div className="w-10 h-10 rounded-full border border-neon-500/30 border-t-neon-500/90 animate-spin" />
            </div>
          ) : pending.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-neon-500/10 bg-black/20 p-6 text-slate-300">
              No pending payments.
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-300">
                    <th className="py-3 px-3">User</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Plan</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">UTR</th>
                    <th className="py-3 px-3">Screenshot</th>
                    <th className="py-3 px-3">Created</th>
                    <th className="py-3 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((p) => (
                    <tr key={p.id} className="border-t border-neon-500/10">
                      <td className="py-3 px-3 font-semibold text-neon-200">{p.user_id}</td>
                      <td className="py-3 px-3 text-slate-300">{p.email || '-'}</td>
                      <td className="py-3 px-3">{p.plan_name}</td>
                      <td className="py-3 px-3 font-semibold">₹{Number(p.amount).toFixed(0)}</td>
                      <td className="py-3 px-3">
                        <span className="inline-block max-w-[220px] truncate">{p.utr || '-'}</span>
                      </td>
                      <td className="py-3 px-3">
                        {p.screenshot_url ? (
                          <a
                            href={p.screenshot_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-neon-200 hover:underline"
                          >
                            View
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-300">{formatDate(p.created_at)}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <button
                            disabled={busyId === p.id}
                            onClick={() => handleAction(p.id, 'approve')}
                            className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 font-semibold hover:bg-emerald-500/15 disabled:opacity-60"
                          >
                            Approve
                          </button>
                          <button
                            disabled={busyId === p.id}
                            onClick={() => handleAction(p.id, 'reject')}
                            className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 font-semibold hover:bg-red-500/15 disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

