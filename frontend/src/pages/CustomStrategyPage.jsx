import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function CustomStrategyPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    strategyDescription: '',
    capital: '',
    maximumDrawdown: '',
    maximumTradesPerDay: '',
    dailyLossLimit: '',
    brokerName: '',
    brokerApiKey: '',
    brokerLoginPin: '',
    brokerSecretToken: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // required: Strategy Description
    if (!form.strategyDescription?.trim()) {
      setError('Strategy Description is required.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('http://127.0.0.1:5000/api/custom-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.fullName,
          email: form.email,
          mobile_number: form.mobileNumber,
          strategy_description: form.strategyDescription,
          capital: form.capital,
          maximum_drawdown: form.maximumDrawdown,
          maximum_trades_per_day: form.maximumTradesPerDay,
          daily_loss_limit: form.dailyLossLimit,
          broker_name: form.brokerName,
          broker_api_key: form.brokerApiKey,
          broker_login_pin: form.brokerLoginPin,
          broker_secret_token: form.brokerSecretToken,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || data?.ok === false) {
        throw new Error(data?.error || 'Failed to submit')
      }

      setSuccess('Strategy request submitted successfully.')
      setForm({
        fullName: '',
        email: '',
        mobileNumber: '',
        strategyDescription: '',
        capital: '',
        maximumDrawdown: '',
        maximumTradesPerDay: '',
        dailyLossLimit: '',
        brokerName: '',
        brokerApiKey: '',
        brokerLoginPin: '',
        brokerSecretToken: '',
      })
    } catch (err) {
      setError(err?.message || 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pt-24 pb-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-neon-200 hover:text-white transition-all text-sm font-semibold"
          >
            ← Back
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
            Customize Your Strategy
          </h1>
          <p className="text-slate-300 mt-2 text-sm sm:text-base">
            Submit your strategy requirements. We will contact you after review.
          </p>
        </div>

        <div className="border border-neon-500/15 bg-black/20 backdrop-blur rounded-3xl p-5 sm:p-7 shadow-[0_0_60px_rgba(168,85,247,0.10)]">
          <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Full Name</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter full name"
              />
            </div>

            {/* Email */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Email</label>
              <input
                name="email"
                value={form.email}
                onChange={onChange}
                type="email"
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter email"
              />
            </div>

            {/* Mobile Number */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Mobile Number</label>
              <input
                name="mobileNumber"
                value={form.mobileNumber}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter mobile number"
              />
            </div>

            {/* Capital */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Capital</label>
              <input
                name="capital"
                value={form.capital}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter capital"
              />
            </div>

            {/* Maximum Drawdown */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Maximum Drawdown</label>
              <input
                name="maximumDrawdown"
                value={form.maximumDrawdown}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter maximum drawdown"
              />
            </div>

            {/* Maximum Trades Per Day */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Maximum Trades Per Day</label>
              <input
                name="maximumTradesPerDay"
                value={form.maximumTradesPerDay}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter max trades per day"
              />
            </div>

            {/* Daily Loss Limit */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Daily Loss Limit</label>
              <input
                name="dailyLossLimit"
                value={form.dailyLossLimit}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter daily loss limit"
              />
            </div>

            {/* Broker Name */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Broker Name</label>
              <input
                name="brokerName"
                value={form.brokerName}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter broker name"
              />
            </div>

            {/* Strategy Description (required) */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-neon-100 mb-1">
                Strategy Description <span className="text-neon-300">(required)</span>
              </label>
              <textarea
                name="strategyDescription"
                value={form.strategyDescription}
                onChange={onChange}
                rows={5}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Describe your strategy requirements..."
              />
            </div>

            {/* Broker API Key */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Broker API Key</label>
              <input
                name="brokerApiKey"
                value={form.brokerApiKey}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter broker API key"
              />
            </div>

            {/* Broker Login PIN */}
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Broker Login PIN</label>
              <input
                name="brokerLoginPin"
                value={form.brokerLoginPin}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter broker login PIN"
              />
            </div>

            {/* Broker Secret Token */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-neon-100 mb-1">Broker Secret Token</label>
              <input
                name="brokerSecretToken"
                value={form.brokerSecretToken}
                onChange={onChange}
                className="w-full bg-black/35 border border-neon-500/15 rounded-2xl px-4 py-3 text-slate-100 outline-none focus:border-neon-500/40"
                placeholder="Enter broker secret token"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-neon-500/80 to-purple-500/70 border border-neon-500/35 text-white text-sm font-extrabold shadow-[0_0_45px_rgba(168,85,247,0.25)] hover:brightness-110 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Strategy Request'}
              </button>

              {error ? (
                <p className="text-red-300 text-sm font-semibold">{error}</p>
              ) : success ? (
                <p className="text-neon-200 text-sm font-semibold">{success}</p>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

