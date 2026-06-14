import { getApiBaseUrl } from '../config/apiBase'

const API_BASE = getApiBaseUrl()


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

