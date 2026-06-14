import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import upiQr from '../assets/payments/image.png'
import { toast } from 'react-hot-toast'

export default function PricingPaymentModal({ open, onClose, plan }) {
  const [utr, setUtr] = useState('')
  const [busy, setBusy] = useState(false)
  const [screenshotFile, setScreenshotFile] = useState(null)

  const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000'

  const amountLabel = useMemo(() => {
    if (!plan) return ''
    return typeof plan.amount === 'number' ? plan.amount : plan.amount
  }, [plan])

  const canSubmit = !!plan && utr.trim().length > 0 && !busy

  const reset = () => {
    setUtr('')
    setBusy(false)
    setScreenshotFile(null)
  }

  const handleClose = () => {
    reset()
    onClose?.()
  }

  const handleSubmit = async () => {
    if (!plan) return
    const trimmedUtr = utr.trim()
    if (!trimmedUtr) {
      toast.error('UTR / Transaction ID is required')
      return
    }

    try {
      setBusy(true)
      const form = new FormData()
      form.append('user_id', plan.user_id)
      form.append('plan_name', plan.name)
      form.append('amount', String(plan.amount))
      form.append('utr', trimmedUtr)
      if (screenshotFile) form.append('screenshot', screenshotFile)

      const res = await fetch(`${API_BASE}/api/payments/request`, {
        method: 'POST',
        body: form,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to submit payment')

      toast.success('Payment submitted successfully. Your subscription will be activated after verification.')
      handleClose()
    } catch (e) {
      toast.error(e?.message || 'Payment submission failed')
    } finally {
      setBusy(false)
    }
  }

  if (!open || !plan) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-2xl glass rounded-3xl p-6 sm:p-8 glow-border shadow-[0_0_70px_rgba(168,85,247,0.20)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">UPI Payment</p>
            <h2 className="mt-2 text-2xl font-extrabold">{plan.name}</h2>
            <p className="mt-1 text-slate-300">Price: <span className="text-neon-200 font-semibold">₹{Number(amountLabel).toFixed(0)}</span></p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-2xl border border-neon-500/15 bg-black/20 hover:bg-black/30 transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-neon-200" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-neon-500/10 bg-black/20 p-5">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-neon-200">Scan & Pay</p>
            </div>

            <div className="mt-4 flex items-center justify-center">
              <img src={upiQr} alt="UPI QR" className="w-[220px] h-[220px] object-contain" />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold">UPI ID</p>
                <p className="mt-1 text-sm font-semibold text-slate-100 break-all">777adityabhatt@okaxis</p>
              </div>
              <p className="text-xs text-slate-400">
                Scan QR using any UPI app and complete payment.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-neon-500/10 bg-black/20 p-5">
            <p className="text-sm font-semibold text-neon-200">Payment Details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Transaction ID / UTR</label>
                <input
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Enter UTR / Transaction ID"
                  className="mt-2 w-full rounded-2xl border border-neon-500/15 bg-black/30 px-4 py-3 text-slate-100 focus:outline-none focus:border-neon-500/30"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest text-neon-300 font-semibold">Screenshot (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                  className="mt-2 w-full text-slate-300"
                />
              </div>

              <button
                disabled={!canSubmit}
                onClick={handleSubmit}
                className="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-neon-500/90 to-purple-500/80 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_55px_rgba(168,85,247,0.35)] hover:brightness-110 transition-all disabled:opacity-60"
              >
                {busy ? 'Submitting…' : "I've Paid"}
              </button>

              <p className="text-xs text-slate-400">
                Payment submitted successfully. Your subscription will be activated after verification.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

