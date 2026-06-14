import { useCallback } from 'react'
import { marketStore } from '../../stores/marketStore/marketStore'
import { useMarketWebsocket } from '../../hooks/websocket/useMarketWebsocket'

export function useMockMarketService({ symbols }) {
  const onTick = useCallback(({ symbol, tick }) => {
    marketStore.upsertTick({ symbol, tick })
  }, [])

  const onCandle = useCallback(({ symbol, timeframe, points, append }) => {
    if (append) {
      const prev = marketStore.getState().bySymbol?.[symbol]?.ohlc?.[timeframe] || []
      const next = [...prev.slice(-59), append]
      marketStore.upsertOhlc({ symbol, timeframe, points: next })
    } else {
      marketStore.upsertOhlc({ symbol, timeframe, points })
    }
  }, [])

  const onDerived = useCallback((d) => {
    marketStore.setDerived(d)
  }, [])

  useMarketWebsocket({
    symbols,
    onTick,
    onCandle,
    onDerived,
  })
}


