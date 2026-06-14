import { useEffect, useMemo, useState } from 'react'

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function makeSeries(seed, length, start, vol) {
  let v = start
  const out = []
  for (let i = 0; i < length; i++) {
    v += (Math.random() * 2 - 1) * vol
    const open = v + (Math.random() * 2 - 1) * (vol * 0.35)
    const close = v
    const high = Math.max(open, close) + Math.abs((Math.random() * 2 - 1) * vol * 0.35)
    const low = Math.min(open, close) - Math.abs((Math.random() * 2 - 1) * vol * 0.35)
    const volume = Math.floor(1000 + Math.abs((Math.random() * 2 - 1) * vol) * 120 + Math.random() * 700)
    out.push({
      x: i,
      open,
      high,
      low,
      close,
      volume,
      seed,
    })
  }
  return out
}

function makePrice(seed, base, vol) {
  // small deterministic-ish drift
  const drift = (seed % 7) * 0.12
  return base + drift
}

export default function useMockMarketData({ tickMs = 1200 } = {}) {
  const instruments = useMemo(
    () => [
      { key: 'NIFTY', base: 24500, vol: 110 },
      { key: 'BANKNIFTY', base: 52000, vol: 180 },
      { key: 'SENSEX', base: 73500, vol: 160 },
      { key: 'BTC', base: 64500, vol: 420 },
      { key: 'ETH', base: 3450, vol: 45 },
      { key: 'GOLD', base: 62000, vol: 130 },
      { key: 'CRUDE_OIL', base: 78, vol: 2.2 },
      { key: 'USDINR', base: 83.1, vol: 0.18 },
      { key: 'INDIA_VIX', base: 12.8, vol: 0.45 },
      { key: 'SECTOR_1', base: 0, vol: 1 },
      { key: 'SECTOR_2', base: 0, vol: 1 },
      { key: 'SECTOR_3', base: 0, vol: 1 },
      { key: 'SECTOR_4', base: 0, vol: 1 },
      { key: 'SECTOR_5', base: 0, vol: 1 },
    ],
    []
  )

  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), tickMs)
    return () => clearInterval(id)
  }, [tickMs])

  const payload = useMemo(() => {
    // Generate new-ish series per tick while keeping structure stable.
    // Candles length chosen to look good for UI.
    const length = 48

    const byKey = {}

    const seriesFor = (inst, index) => {
      const seed = (index + 1) * 1000 + tick
      const start = makePrice(seed, inst.base || 100, inst.vol || 1)
      return makeSeries(seed, length, start, inst.vol || 1)
    }

    instruments.forEach((inst, idx) => {
      if (inst.key.startsWith('SECTOR_')) {
        // Sector indices: percentage-like movers
        const seed = (idx + 1) * 1000 + tick
        let v = (Math.sin(seed) + 1) * 0.8
        const out = []
        for (let i = 0; i < length; i++) {
          v += (Math.random() * 2 - 1) * 0.12
          const open = v + (Math.random() * 2 - 1) * 0.05
          const close = v
          const high = Math.max(open, close) + Math.abs((Math.random() * 2 - 1) * 0.06)
          const low = Math.min(open, close) - Math.abs((Math.random() * 2 - 1) * 0.06)
          const volume = Math.floor(800 + Math.abs((Math.random() * 2 - 1) * 220) + Math.random() * 500)
          out.push({ x: i, open, high, low, close, volume, seed })
        }
        byKey[inst.key] = out
        return
      }
      byKey[inst.key] = seriesFor(inst, idx)
    })

    // Build market movers / heatmap values
    const movers = [
      { label: 'NIFTY', delta: (Math.random() * 1.8 - 0.4).toFixed(2) + '%' },
      { label: 'BANKNIFTY', delta: (Math.random() * 2.6 - 0.7).toFixed(2) + '%' },
      { label: 'SENSEX', delta: (Math.random() * 1.9 - 0.35).toFixed(2) + '%' },
      { label: 'BTC', delta: (Math.random() * 3.0 - 0.8).toFixed(2) + '%' },
      { label: 'ETH', delta: (Math.random() * 3.2 - 0.9).toFixed(2) + '%' },
      { label: 'GOLD', delta: (Math.random() * 1.4 - 0.2).toFixed(2) + '%' },
    ]

    const heatmap = Array.from({ length: 8 }).map((_, i) => {
      return Array.from({ length: 10 }).map((__, j) => {
        const v = (Math.sin((i + 1) * 0.9 + j * 0.35 + tick * 0.03) + 1) * 50 + Math.random() * 18
        return Math.round(v)
      })
    })

    return { byKey, movers, heatmap, updatedAt: Date.now() }
  }, [instruments, tick])

  const getLatest = (key) => {
    const candles = payload.byKey[key] || []
    const last = candles[candles.length - 1]
    const prev = candles[candles.length - 2]
    const change = prev ? ((last.close - prev.close) / prev.close) * 100 : 0
    return { last, change, close: last?.close, volume: last?.volume }
  }

  return {
    instruments: instruments.map((i) => i.key),
    payload,
    getLatest,
  }
}

