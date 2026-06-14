import { getApiBaseUrl } from '../config/apiBase'

const API_BASE = getApiBaseUrl()


export async function fetchAlgoStatus() {
  const url = `${API_BASE}/status`
  console.log('[fetchAlgoStatus] GET', url)
  const res = await fetch(url, { method: 'GET' })
  const data = await res.json()
  return data
}

export async function startAlgo(payload = {}) {
  const res = await fetch(`${API_BASE}/start-algo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {}),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to start algo')
  return data
}

export async function stopAlgo(payload = {}) {
  const instanceIds = payload?.instanceIds ?? []

  // TEMP log as requested
  console.log('[STOP REQUEST]', { instanceIds })

  const res = await fetch(`${API_BASE}/stop-algo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instanceIds }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to stop algo')
  return data
}


