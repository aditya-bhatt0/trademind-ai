import { useEffect, useMemo, useSyncExternalStore } from 'react'

// Minimal store (React 18) without external deps.
// Later: can be swapped with Zustand/Redux while keeping selectors.

function createMarketStore() {
  let state = {
    status: 'disconnected', // connected | reconnecting | disconnected
    updatedAt: 0,
    // symbol -> { tick, ohlc: { [timeframe]: points[] } }
    bySymbol: {},
    // derived panels
    movers: [],
    breadth: {
      adv: 0,
      dec: 0,
      unchanged: 0,
    },
    sectorStrength: [], // [{ sector, changePct }]
    news: [], // [{ id, title, source, time }]
    sentiment: {
      label: 'NEUTRAL',
      score: 0,
    },
    calendar: [], // [{ id, title, time }]
    heatmap: [], // matrix for UI
    activeSymbols: [],
    volatility: {
      vix: 0,
      movePct: 0,
    },
  }

  const listeners = new Set()

  const getState = () => state

  const setState = (patch) => {
    state = { ...state, ...patch, updatedAt: Date.now() }
    listeners.forEach((l) => l())
  }

  const emit = () => {
    listeners.forEach((l) => l())
  }

  const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  // Updaters used by adapters
  const resetMarket = () => {
    console.log('[store reset] clearing bySymbol/ohlc/ticks')
    state = {
      ...state,
      status: 'disconnected',
      updatedAt: Date.now(),
      bySymbol: {},
      movers: [],
      breadth: { adv: 0, dec: 0, unchanged: 0 },
      sectorStrength: [],
      news: [],
      sentiment: { label: 'NEUTRAL', score: 0 },
      calendar: [],
      heatmap: [],
      activeSymbols: [],
      volatility: { vix: 0, movePct: 0 },
    }
    emit()
  }

  const upsertOhlc = ({ symbol, timeframe, points }) => {
    // [ohlc append] points expected to already be deduped/controlled by the websocket layer
    state = {
      ...state,
      bySymbol: {
        ...state.bySymbol,
        [symbol]: {
          ...(state.bySymbol[symbol] || {}),
          ohlc: {
            ...(state.bySymbol[symbol]?.ohlc || {}),
            [timeframe]: points,
          },
        },
      },
      updatedAt: Date.now(),
    }
    console.log('[ohlc append] history length', { symbol, timeframe, len: points?.length || 0 })
    emit()
  }


  const upsertTick = ({ symbol, tick }) => {
    state = {
      ...state,
      bySymbol: {
        ...state.bySymbol,
        [symbol]: {
          ...(state.bySymbol[symbol] || {}),
          tick,
        },
      },
      updatedAt: Date.now(),
    }
    emit()
  }

  const setDerived = (patch) => {
    setState(patch)
  }

  const api = {
    getState,
    subscribe,
    setStatus: (status) => setDerived({ status }),
    upsertOhlc,
    upsertTick,
    setDerived,
  }

  return api
}

export const marketStore = createMarketStore()

export function useMarketStore(selector = (s) => s) {
  const subscribe = (cb) => marketStore.subscribe(cb)
  const getSnapshot = () => marketStore.getState()

  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return selector(state)
}

