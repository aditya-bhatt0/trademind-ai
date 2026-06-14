/**
 * Unified market data contracts.
 * These are used by the store and by UI widgets.
 *
 * Later: broker adapters should translate their native payloads into these contracts.
 */

export function createOhlcPoint({ t, open, high, low, close, volume }) {
  return { t, open, high, low, close, volume }
}

export function createTick({ symbol, t, last, volume, bid, ask }) {
  return { symbol, t, last, volume, bid, ask }
}

