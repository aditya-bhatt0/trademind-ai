import { useMemo } from 'react'
import LiveMarketCard from '../components/dashboard/market/components/LiveMarketCard'

const INSTRUMENTS = [
  { symbol: 'NIFTY', title: 'NIFTY' },
  { symbol: 'BANKNIFTY', title: 'BANKNIFTY' },

  { symbol: 'INDIA_VIX', title: 'INDIA_VIX' },
]


export default function DashboardCardsPage() {
  const cardSymbols = useMemo(() => INSTRUMENTS.map((i) => i.symbol), [])

  return (
    <div className="px-4 sm:px-6 pb-8 max-w-[1240px] mx-auto">
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {INSTRUMENTS.map((inst) => (
          <LiveMarketCard key={inst.symbol} symbol={inst.symbol} title={inst.title} symbolsScope={cardSymbols} />
        ))}
      </div>
    </div>
  )
}

