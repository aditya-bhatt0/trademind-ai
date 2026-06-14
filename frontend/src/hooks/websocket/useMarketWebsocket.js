console.log('[useMarketWebsocket UPDATED FILE LOADED]')

import { useEffect, useMemo, useRef } from 'react'

console.log('[ACTIVE WEBSOCKET HOOK MODULE LOAD] useMarketWebsocket module')


import { io } from 'socket.io-client'
import { toCanonicalSymbol } from '../../utils/symbolMapping'
import { marketStore } from '../../stores/marketStore/marketStore'
import { getApiBaseUrl } from '../../config/apiBase'


const DRIFT_EPS = 1e-9
const MAX_OHLC_POINTS = 60
const FLUSH_INTERVAL_MS = 1000

function safeNum(x, fallback = 0) {
  const n = typeof x === 'number' ? x : Number(x)
  return Number.isFinite(n) ? n : fallback
}

function pctChange(prev, next) {
  if (prev == null || next == null) return 0
  return ((next - prev) / (prev + DRIFT_EPS)) * 100
}

export function useMarketWebsocket({ symbols, timeframe = '1m', onTick, onCandle, onDerived } = {}) {
  console.log('[HOOK PARAMS]', { symbols })
  const socketRef = useRef(null)
  const lastEventTsRef = useRef(0)

  const allowed = useMemo(() => {
    console.log('[ALLOWED SOURCE SYMBOLS]', symbols)
    const arr = (symbols || []).map((s) => (toCanonicalSymbol ? toCanonicalSymbol(s) : s))
    console.log('[ALLOWED MAPPED]', arr)
    const set = new Set(arr)
    console.log('[ALLOWED SET]', set.size, Array.from(set))
    return set
  }, [symbols])


  useEffect(() => {
    console.log('[creating socket connection]')

    const socket = io(getApiBaseUrl(), {
      // Force polling only to avoid websocket upgrade issues in local dev.
      transports: ['polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    })

    socketRef.current = socket
    console.log('[HOOK EFFECT START] socket created, transports:', socket.io.opts?.transports)


    const latestTickBuffer = {}
    let flushTimer = null

    const flushToStore = () => {
      console.log('[FLUSH TIMER TICK]')
      const symbolsToFlush = Object.keys(latestTickBuffer)
      console.log('[FLUSH SYMBOLS]', symbolsToFlush)

      if (!symbolsToFlush.length) return

      symbolsToFlush.forEach((canonical) => {
        const tickObj = latestTickBuffer[canonical]
        if (!tickObj) return

        const last = tickObj?.last ?? tickObj?.ltp ?? tickObj?.close
        const t = tickObj?.t ?? tickObj?.timestamp ?? Date.now()

        const normalizedOHLCPoint = {
          t,
          open: last,
          high: last,
          low: last,
          close: last,
          bid: tickObj?.bid,
          ask: tickObj?.ask,
          volume: tickObj?.volume,
        }

        console.log('[REAL RENDER]', { symbol: canonical, t, last })


        try {
          const state = marketStore.getState()
          const prevArr = state.bySymbol?.[canonical]?.ohlc?.['1m'] || []
          const prevLast = prevArr[prevArr.length - 1]
          const isDupTs = prevLast?.t === normalizedOHLCPoint.t

          console.log('[store before update]', { symbol: canonical, len: prevArr.length, lastClose: prevLast?.close })

          const nextArr = isDupTs ? prevArr : [...prevArr, normalizedOHLCPoint]
          const clippedArr = nextArr.slice(-MAX_OHLC_POINTS)

          // REAL-only mode: do not synthesize OHLC/candles from ticks.
          marketStore.upsertTick({ symbol: canonical, tick: tickObj })

          console.log('[store after update]', {
            symbol: canonical,
            len: clippedArr.length,
            lastClose: clippedArr[clippedArr.length - 1]?.close,
          })
        } catch (e) {
          console.log('[useMarketWebsocket] tick->ohlc store error', e)
        }

          // TEMP verification log for required store shape.
          // LiveMarketCard expects: bySymbol[canonical].last (NOT ltp/close).

        marketStore.upsertTick({
          symbol: canonical,
          tick: {
            ...tickObj,
            last: tickObj?.last ?? tickObj?.ltp,
            timestamp: tickObj?.timestamp ?? t,
          },
        })
        const after = marketStore.getState()
        console.log('[STORE WRITE]', canonical, tickObj)
        console.log('[STORE AFTER WRITE]', marketStore.getState().bySymbol?.[canonical])
        console.log('[STORE AFTER WRITE TICK]', canonical, marketStore.getState().bySymbol?.[canonical]?.tick)



        onTick?.({ symbol: canonical, tick: tickObj })
        delete latestTickBuffer[canonical]
      })

      // derived (live-only from current OHLC)
      try {
        const state = marketStore.getState()
        const bySymbol = state.bySymbol || {}
        const canonicalSymbols = Array.from(allowed)
        const activeSymbols = canonicalSymbols
          .filter((s) => bySymbol?.[s]?.ohlc?.['1m']?.length)
          .slice(0, 10)

        const movers = activeSymbols
          .map((sym) => {
            const ohlc = bySymbol?.[sym]?.ohlc?.['1m'] || []
            const last = ohlc[ohlc.length - 1]
            const prev = ohlc[ohlc.length - 2]
            const deltaPct = pctChange(prev?.close, last?.close)
            return { label: sym, deltaPct }
          })
          .sort((a, b) => safeNum(b.deltaPct) - safeNum(a.deltaPct))

        const moversTop = movers.slice(0, 6).map((m) => ({ label: m.label, delta: m.deltaPct }))

        const breadthSymbols = ['NIFTY', 'BANKNIFTY', 'SENSEX']
        const deltas = breadthSymbols.map((sym) => {
          const ohlc = bySymbol?.[sym]?.ohlc?.['1m'] || []
          const last = ohlc[ohlc.length - 1]
          const prev = ohlc[ohlc.length - 2]
          return pctChange(prev?.close, last?.close)
        })

        const adv = deltas.filter((d) => d > 0).length
        const dec = deltas.filter((d) => d < 0).length
        const unchanged = Math.max(0, 3 - adv - dec)

        marketStore.setDerived({
          movers: moversTop.map(({ label, delta }) => ({ label, delta })),
          breadth: { adv, dec, unchanged },
          activeSymbols,
        })
      } catch {}

      onDerived?.({ ts: Date.now() })
    }

    flushTimer = setInterval(flushToStore, FLUSH_INTERVAL_MS)

    socket.on('connect', () => {
      console.log('[socket connected]', socket.id)
      console.log('[BEFORE resetMarket] bySymbol keys:', Object.keys(marketStore.getState().bySymbol || {}))
      marketStore.resetMarket?.()
      console.log('[AFTER resetMarket] bySymbol keys:', Object.keys(marketStore.getState().bySymbol || {}))
      marketStore.setStatus('connected')
      lastEventTsRef.current = Date.now()
    })


    console.log('[REGISTERING socket.onAny]')
    socket.onAny((event, ...args) => {
      console.log('[SOCKET EVENT]', event, args)
    })



    socket.on('connect_error', (err) => {
      console.log('[socket connect_error]', err)
      marketStore.setStatus('reconnecting')
    })

    socket.on('disconnect', (reason) => {
      console.log('[socket disconnected]', reason)
      marketStore.setStatus('reconnecting')
    })

    console.log('[REGISTERING market_event listener]')
    socket.on('market_event', (payload) => {
      console.log('[MARKET EVENT RECEIVED]', payload)

      lastEventTsRef.current = Date.now()

      if (payload?.ticks?.length) {
        payload.ticks.forEach((t) => {
          console.log('[TICK NORMALIZED]', {
            symbol: t?.symbol,
            token: t?.tick?.token,
            ltp: t?.tick?.last,
            exchangeType: t?.tick?.exchangeType,
            raw: t,
          })
        })
      }

      if (payload?.ticks?.length) {
        payload.ticks.forEach((t) => {
          const rawSymbol = t?.symbol

          console.log('[WS TICK INCOMING SYMBOL]', rawSymbol)

          // Normalize SmartAPI symbols -> dashboard keys.
          // (TEMP mapping to avoid relying solely on toCanonicalSymbol)
          const normalizedSymbol = (() => {
            const s = String(rawSymbol || '').toUpperCase().replace(/\s+/g, '')
            if (s === 'INDIAVIX' || s === 'INDIAVIX' || s === 'INDIA_VIX') return 'INDIA_VIX'
            if (s === 'CRUDEOIL' || s === 'CRUDE_OIL') return 'CRUDE_OIL'
            if (s === 'GOLDM' || s === 'GOLD') return 'GOLD'
            // NIFTY/BANKNIFTY pass through
            if (s === 'NIFTY') return 'NIFTY'
            if (s === 'BANKNIFTY') return 'BANKNIFTY'
            // Fallback: use existing canonical mapper
            const c = toCanonicalSymbol ? toCanonicalSymbol(rawSymbol) : rawSymbol
            return c
          })()

          const canonical = normalizedSymbol
          console.log('[WS TICK AFTER NORMALIZATION]', canonical)
          console.log('[AFTER CANONICAL]', canonical)

          console.log('[ABOUT TO BUFFER]', { canonical, hasTick: Boolean(t?.tick), tick: t?.tick })

          if (!allowed.size) {
            console.log('[GUARD FAILED]', {
              canonical,
              allowedSize: allowed.size,
              allowedHasCanonical: false,
              hasTick: Boolean(t?.tick),
            })
            return
          }

          if (!allowed.has(canonical)) {
            console.log('[GUARD FAILED]', {
              canonical,
              allowedSize: allowed.size,
              allowedHasCanonical: allowed.has(canonical),
              hasTick: Boolean(t?.tick),
            })
            return
          }
          // Buffer latest tick; only flushed once per second.
          latestTickBuffer[canonical] = t?.tick
          console.log('[TICK BUFFERED]', canonical)


        })
      }

      if (payload?.candles?.length) {
        payload.candles.forEach((c) => {
          const canonical = toCanonicalSymbol(c.symbol)
          if (allowed.size && !allowed.has(canonical)) return

          if (c.append) onCandle?.({ symbol: canonical, timeframe: c.timeframe || timeframe, append: c.append })
          else if (c.points) onCandle?.({ symbol: canonical, timeframe: c.timeframe || timeframe, points: c.points })
        })
      }
    })

    const staleTimer = setInterval(() => {
      const now = Date.now()
      const last = lastEventTsRef.current || 0
      if (socket.connected && last && now - last > 3500) {
        marketStore.setStatus('reconnecting')
        try {
          socket.disconnect()
          socket.connect()
        } catch {}
      }
    }, 1000)

    return () => {
      clearInterval(staleTimer)
      if (flushTimer) clearInterval(flushTimer)
      socket.off('market_event')
      socket.off('connect')
      socket.off('disconnect')
      socket.off('connect_error')
      socket.offAny()
      socket.disconnect()
      socketRef.current = null
      marketStore.setStatus('disconnected')
    }

  }, [allowed, timeframe, onTick, onCandle, onDerived])
}

