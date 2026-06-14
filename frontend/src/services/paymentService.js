const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000'

export async function submitPaymentRequest({ formData }) {
  const res = await fetch(`${API_BASE}/api/payments/request`, {
    method: 'POST',
    body: formData,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to submit payment')
  return data
}

export async function fetchPendingPayments() {
  const res = await fetch(`${API_BASE}/api/payments/admin/pending`)
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to load pending payments')
  return data
}

