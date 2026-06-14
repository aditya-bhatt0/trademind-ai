import DashboardCardsPage from './DashboardCardsPage'
import { useMarketWebsocket } from '../hooks/websocket/useMarketWebsocket'

export default function DashboardPage() {
  console.log("[DashboardPage rendered]")

  useMarketWebsocket({ symbols: ['NIFTY','BANKNIFTY','INDIA_VIX','USDINR','GOLD','CRUDE_OIL'] })


  return (
    <div className="pt-20">
      <DashboardCardsPage />
    </div>
  )
}

