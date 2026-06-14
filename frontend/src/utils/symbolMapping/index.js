// Centralized symbol mapping.
// Later: replace with broker/provider symbol conventions.

export const BROKER_SYMBOLS = {
  NIFTY: 'NIFTY_50',
  BANKNIFTY: 'BANKNIFTY',
  SENSEX: 'SENSEX',
  BTC: 'BTCUSD',
  ETH: 'ETHUSD',
  GOLD: 'XAUUSD',
  CRUDE_OIL: 'WTIUSD',
  USDINR: 'USDINR',
  INDIA_VIX: 'VIX',

  // sector indices
  SECTOR_IT: 'SECTOR_IT',
  SECTOR_BANKING: 'SECTOR_BANKING',
  SECTOR_METAL: 'SECTOR_METAL',
  SECTOR_ENERGY: 'SECTOR_ENERGY',
  SECTOR_AUTO: 'SECTOR_AUTO',
}

export const CANONICAL_SYMBOLS = Object.keys(BROKER_SYMBOLS)

export function toBrokerSymbol(canonical) {
  return BROKER_SYMBOLS[canonical] || canonical
}

export function toCanonicalSymbol(symbol) {
  if (!symbol) return symbol

  // Canonicalize Sensex aliases to SENSEX
  const s = String(symbol).trim().toUpperCase()
  const sensexAliases = new Set([
    'SENSEX',
    'BSESN',
    'BSE_SENSEX',
    'SENSEX_INDEX',
    'SENSEX50',
    'BSESN_INDEX',
    'SENSEX50_INDEX',
  ])
  if (sensexAliases.has(s)) return 'SENSEX'

  const entry = Object.entries(BROKER_SYMBOLS).find(([, v]) => String(v).toUpperCase() === String(s).toUpperCase())
  return entry ? entry[0] : symbol
}


export function defaultWatchlist() {
  return [
    'NIFTY',
    'BANKNIFTY',
    'SENSEX',
    'BTC',
    'ETH',
    'GOLD',
    'CRUDE_OIL',
    'USDINR',
    'INDIA_VIX',
    // sector indices (placeholder canonical symbols)
    'SECTOR_IT',
    'SECTOR_BANKING',
    'SECTOR_METAL',
    'SECTOR_ENERGY',
    'SECTOR_AUTO',
  ]
}

