import { toBrokerSymbol } from '../../utils/symbolMapping'

// Mock adapter that behaves like a websocket adapter.
// It produces:
// - tick updates
// - candle streaming (OHLC arrays)
// - derived movers, breadth, news, heatmap, volatility

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeSeed(symbol) {
  let h = 0
  for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) >>> 0
  return h
}

function makeOhlcSeries({ seed, startPrice, vol, length, stepMs, now }) {
  const rnd = mulberry32(seed)
  let price = startPrice
  const points = []
  for (let i = 0; i < length; i++) {
    const t = now - (length - i) * stepMs
    const delta = (rnd() - 0.5) * vol
    const open = price
    price = Math.max(0.0001, price + delta)
    const close = price
    const high = Math.max(open, close) + rnd() * vol * 0.45
    const low = Math.min(open, close) - rnd() * vol * 0.45
    const volume = Math.floor(800 + rnd() * 4000 + Math.abs(delta) * 1200)
    points.push({ t, open, high, low, close, volume })
  }
  return points
}

function tickFromLast(point, rnd) {
  const noise = (rnd() - 0.5) * 0.002
  const last = point.close * (1 + noise)
  const bid = last * (1 - 0.0008)
  const ask = last * (1 + 0.0008)
  return { last, bid, ask, volume: Math.floor(point.volume * (0.5 + rnd())) }
}

const CATALOG = {
  NIFTY: { start: 24500, vol: 120 },
  BANKNIFTY: { start: 52000, vol: 210 },
  SENSEX: { start: 73500, vol: 160 },
  BTC: { start: 64500, vol: 520 },
  ETH: { start: 3450, vol: 70 },
  GOLD: { start: 62000, vol: 220 },
  CRUDE_OIL: { start: 78, vol: 2.4 },
  USDINR: { start: 83.1, vol: 0.35 },
  INDIA_VIX: { start: 12.8, vol: 0.55 },
  SECTOR_IT: { start: 1.4, vol: 0.09 },
  SECTOR_BANKING: { start: 1.2, vol: 0.08 },
  SECTOR_METAL: { start: 1.1, vol: 0.08 },
  SECTOR_ENERGY: { start: 1.15, vol: 0.08 },
  SECTOR_AUTO: { start: 1.05, vol: 0.07 },
}

export class MockBrokerAdapter {
  constructor({ symbols, timeframe = '1m' } = {}) {
    this.canonicalSymbols = symbols || []
    this.timeframe = timeframe
    this._timer = null
    this._connected = false
    this._tickMs = 900
    this._candleStepMs = 60_000
    this._candleLength = 60
    this._rndBySymbol = new Map()
    this._priceCache = new Map()

    // callbacks
    this.onTick = () => {}
    this.onCandle = () => {}
    this.onDerived = () => {}

    this._lastDerivedT = 0
  }

  setSymbols(symbols) {
    this.canonicalSymbols = symbols
  }

  connect() {
    this._connected = true

    // init rng + price cache
    const now = Date.now()
    this.canonicalSymbols.forEach((sym) => {
      const seed = makeSeed(sym)
      const rnd = mulberry32(seed)
      this._rndBySymbol.set(sym, rnd)
      const cat = CATALOG[sym] || { start: 100, vol: 1 }
      const startPrice = cat.start * (0.85 + rnd() * 0.3)
      this._priceCache.set(sym, startPrice)

      const points = makeOhlcSeries({
        seed: seed + 10,
        startPrice,
        vol: cat.vol,
        length: this._candleLength,
        stepMs: this._candleStepMs,
        now,
      })

      this.onCandle({ symbol: sym, timeframe: this.timeframe, points })
    })

    this._timer = setInterval(() => {
      if (!this._connected) return
      this._emitStep()
    }, this._tickMs)
  }

  disconnect() {
    this._connected = false
    if (this._timer) clearInterval(this._timer)
    this._timer = null
  }

  _emitStep() {
    const now = Date.now()

    // tick
    this.canonicalSymbols.forEach((sym) => {
      const cat = CATALOG[sym] || { start: 100, vol: 1 }
      const rnd = this._rndBySymbol.get(sym) || mulberry32(makeSeed(sym))
      const lastPrice = this._priceCache.get(sym) || cat.start

      // drift
      const delta = (rnd() - 0.5) * (cat.vol * 0.08)
      const next = Math.max(0.0001, lastPrice + delta)
      this._priceCache.set(sym, next)

      const point = {
        open: next * (1 - (rnd() - 0.5) * 0.003),
        high: next * (1 + rnd() * 0.01),
        low: next * (1 - rnd() * 0.01),
        close: next,
        volume: Math.floor(500 + rnd() * 5000),
        t: now,
      }

      const tick = {
        t: now,
        last: next,
        bid: tickFromLast(point, rnd).bid,
        ask: tickFromLast(point, rnd).ask,
        volume: tickFromLast(point, rnd).volume,
      }

      this.onTick({ symbol: sym, tick })

      // occasionally stream a new candle point (simulate websocket)
      if (rnd() > 0.55) {
        this.onCandle({ symbol: sym, timeframe: this.timeframe, append: point })
      }
    })

    // derived panels update throttled
    if (now - this._lastDerivedT > 2500) {
      this._lastDerivedT = now
      this._emitDerived(now)
    }
  }

  _emitDerived(now) {
    // movers based on synthetic last changes
    const movers = this.canonicalSymbols
      .filter((s) => CATALOG[s])
      .map((s) => {
        const rnd = this._rndBySymbol.get(s) || mulberry32(makeSeed(s))
        const changePct = (rnd() - 0.45) * 4.5
        return { label: s, delta: `${changePct >= 0 ? '+' : ''}${changePct.toFixed(2)}%` }
      })
      .sort((a, b) => Number(b.delta) - Number(a.delta))

    const adv = 1120 + Math.floor(((now / 1000) % 120) * 1.6)
    const dec = 980 + Math.floor(((now / 1000) % 90) * 1.4)
    const unchanged = 180 + Math.floor(((now / 1000) % 40) * 2.0)

    const sectorKeys = ['SECTOR_IT', 'SECTOR_BANKING', 'SECTOR_METAL', 'SECTOR_ENERGY', 'SECTOR_AUTO']
    const sectorStrength = sectorKeys.map((k) => {
      const rnd = this._rndBySymbol.get(k) || mulberry32(makeSeed(k))
      const changePct = (rnd() - 0.5) * 2.8
      return { sector: k.replace('SECTOR_', ''), changePct }
    })

    const heatmap = Array.from({ length: 8 }).map((_, i) =>
      Array.from({ length: 10 }).map((__, j) => {
        const rnd = this._rndBySymbol.get(sectorKeys[(i + j) % sectorKeys.length]) || mulberry32(1000 + i * 10 + j)
        const v = (Math.sin((i + 1) * 0.7 + j * 0.3 + now * 0.0004) + 1) * 42 + rnd() * 12
        return Math.round(v)
      })
    )

    const news = [
      'NIFTY holds range as volatility eases into next session',
      'Banking shares outperform amid rate stability expectations',
      'Crypto rebound: BTC strength lifts risk appetite',
      'Gold bids firm on USD softness and hedging demand',
      'Oil steadies as traders watch inventory and demand signals',
    ].map((title, idx) => ({
      id: `${now}-${idx}`,
      title,
      source: 'TM Newswire',
      time: new Date(now - idx * 600_000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }))

    const sentimentScore = (movers[0]?.delta ? Number(movers[0].delta.replace('%', '')) : 0) / 10
    const sentimentLabel = sentimentScore > 0.2 ? 'BULLISH' : sentimentScore < -0.2 ? 'BEARISH' : 'NEUTRAL'

    const calendar = [
      { id: `${now}-cal-1`, title: 'US CPI (MoM)', time: '10:30' },
      { id: `${now}-cal-2`, title: 'FII Flows (Index)', time: '12:15' },
      { id: `${now}-cal-3`, title: 'NSE Sector Update', time: '15:00' },
    ]

    const volatility = { vix: CATALOG.INDIA_VIX.start + (Math.sin(now * 0.0012) * 0.7), movePct: (Math.cos(now * 0.001) * 1.2) }

    const activeSymbols = this.canonicalSymbols.slice(0, 10)

    this.onDerived({
      movers,
      breadth: { adv, dec, unchanged },
      sectorStrength,
      heatmap,
      news,
      sentiment: { label: sentimentLabel, score: sentimentScore },
      calendar,
      volatility,
      activeSymbols,
    })
  }
}

