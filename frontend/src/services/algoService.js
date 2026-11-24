import { getApiBaseUrl } from '../config/apiBase'

export async function fetchAlgoStatus() {
  const base = getApiBaseUrl()
  const url = `${base}/status`
  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
  })
  const data = await res.json()
  return data
}

export async function startAlgo(payload = {}) {
  const base = getApiBaseUrl()
  const res = await fetch(`${base}/start-algo`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(payload || {}),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to start algo')
  return data
}

export async function stopAlgo(payload = {}) {
  const base = getApiBaseUrl()
  const instanceIds = payload?.instanceIds ?? []

  const res = await fetch(`${base}/stop-algo`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ instanceIds }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data?.error || 'Failed to stop algo')
  return data
}


