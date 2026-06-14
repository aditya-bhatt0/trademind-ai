import { useEffect, useMemo, useRef, useState } from 'react'
import ReactApexChart from 'react-apexcharts'



import { useMarketStore } from '../../../../stores/marketStore/marketStore'



export default function LiveMarketCard({ symbol, title, symbolsScope }) {
  console.log('[CARD COMPONENT MOUNTED]', symbol);

  const historyRef = useRef([])
  const [, forceRerender] = useState(0)

  // console.log("[LiveMarketCard props]", { symbol, title, symbolsScope })



  const scopeSet = useMemo(() => new Set(symbolsScope || []), [symbolsScope])







  const market = useMarketStore(
    state => state.bySymbol?.[symbol]
  )

  const last = market?.last ?? market?.ltp ?? market?.tick?.last ?? 0

  // Keep chart based on OHLC if present, but the card price/last must come from `market.tick.*` (websocket writes tick into `market`).



  const ohlc = useMarketStore((s) => s.bySymbol?.[symbol]?.ohlc?.['1m'] || [])
  const seriesData = useMemo(() => ohlc.slice(-60).map((p) => p.close).filter((v) => Number.isFinite(v)), [ohlc])

  console.log('[CARD SELECTOR]', { symbol, market, ohlc, seriesData })

  console.log('[CARD DATA SOURCE]', {
    symbol,
    market,
    marketKeys: market ? Object.keys(market) : [],
  })

  console.log('[CARD PRICE]', {
    symbol,
    ltp: market?.ltp,
    last: market?.last,
    bid: market?.bid,
    ask: market?.ask,
    market,
  })

  const changePct = 0


  const up = changePct >= 0

  console.log('[PRICE INPUTS]', {
    symbol,
    last,
    ltp: market?.ltp,
    market,
  })

  const price =
    market?.last ??
    market?.ltp ??
    market?.tick?.last ??
    0


  console.log('[PRICE RESULT]', {
    symbol,
    price,
  })


  console.log('[FINAL PRICE]', {
    symbol,
    market,
    last,
    price,
  })



  const [chartSeries, setChartSeries] = useState(seriesData)
  const lastAppliedLenRef = useRef(0)

  // Sparkline state: keep last 30 displayed prices (already scaled/formatted inputs)
  const priceHistoryRef = useRef([])


  useEffect(() => {
    // update only when new points arrive
    if (seriesData.length !== lastAppliedLenRef.current) {
      lastAppliedLenRef.current = seriesData.length
      setChartSeries(seriesData)
    }
  }, [seriesData])

  const color = up ? '#22c55e' : '#f472b6'


  const options = useMemo(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        animations: { enabled: true, easing: 'linear', dynamicAnimation: { speed: 200 } },
        foreColor: '#E5E7EB',
        background: 'transparent',
        sparkline: { enabled: false },
      },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 2 },
      grid: { show: false },
      legend: { show: false },
      xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
      tooltip: { theme: 'dark', x: { show: false } },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 0.5,
          opacityFrom: 0.28,
          opacityTo: 0.02,
          stops: [0, 90, 100],
        },
      },
      colors: [color],
      markers: { size: 0 },
      theme: { mode: 'dark' },
    }),
    [color]
  )

  const series = useMemo(() => [{ name: title, data: chartSeries }], [chartSeries, title])

  // TEMP diagnostics requested
  if (symbol === 'SENSEX') {
    console.log('[SENSEX card props]', { symbol, title, symbolsScope })
    console.log('[SENSEX card resolved]', {
      // raw store intentionally omitted to avoid missing imports in this TEMP debug
      ohlc1m: ohlc,
      last,
    })
  }


  console.log('[CARD PROPS]', {
    symbol,
    market,
    marketKeys: market ? Object.keys(market) : null,
  })

  // TEMP: store identity + bySymbol existence proof
  try {
    console.log('[STORE ROOT LIVE]', useMarketStore.getState?.())
    console.log('[STORE BYSYMBOL LIVE]', useMarketStore.getState?.()?.bySymbol)
    console.log('[STORE KEYS LIVE]', Object.keys(useMarketStore.getState?.() || {}))
    console.log(
      '[STORE BYSYMBOL KEYS LIVE]',
      Object.keys(useMarketStore.getState?.()?.bySymbol || {})
    )
  } catch (e) {
    console.log('[STORE TEMP LOG ERROR]', e)
  }

  console.log('[STORE MODULE LIVE]', useMarketStore)


  console.log('[CARD HEADER]', {
    symbol,
    displayName: symbol,
  })

  console.log('[CARD PRICE]', {
    symbol,
    market,
    tick: market?.tick,
    last: market?.tick?.last,
  })

  // If this symbol is not in scope yet, render placeholder empty.
  if (scopeSet.size && !scopeSet.has(symbol)) return null


  return (
    <div className="rounded-3xl border border-neon-500/12 bg-black/20 shadow-[0_0_55px_rgba(168,85,247,0.10)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs uppercase tracking-widest text-neon-300 font-semibold truncate">{title}</p>
            <span className="inline-flex items-center gap-2 text-[10px] px-2 py-1 rounded-full border border-neon-500/15 bg-black/25 text-neon-200 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.45)]" />
              {(() => {
                const tick = last?.t || last?.timestamp;
                const now = Date.now();
                const ageMs = tick ? now - tick : Infinity;
                return ageMs > 60000 ? 'MARKET CLOSED' : 'LIVE'
              })()}

            </span>
          </div>
          {(() => {
            const formattedPrice = (price / 100).toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })

            return (
              <>
                <div className="mt-2 text-2xl font-extrabold text-neon-200">{formattedPrice}</div>

              </>
            )
          })()}

          <div
            className={`text-sm font-extrabold ${up ? 'text-emerald-200' : 'text-f472b6'} px-2 py-1 rounded-full bg-black/20 border border-neon-500/10`}
          >
            {Number.isFinite(changePct) ? `${up ? '+' : ''}${changePct.toFixed(2)}%` : '—'}
          </div>
        </div>

        <div className="mt-3">
          <ReactApexChart
            options={options}
            series={series}
            type="area"
            height={160}
          />
        </div>

      </div>
    </div>


  )
}



