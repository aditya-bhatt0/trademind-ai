import Chart from 'react-apexcharts'

const baseOptions = {
  chart: {
    type: 'candlestick',
    toolbar: { show: false },
    zoom: { enabled: false },
    animations: { enabled: true },
    foreColor: '#E5E7EB',
    background: 'transparent',
  },
  grid: { show: false },
  stroke: { width: 1 },
  plotOptions: {
    candlestick: {
      colors: {
        upward: '#34d399',
        downward: '#f472b6',
      },
    },
  },
  xaxis: {
    labels: { show: false },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    tooltip: { enabled: true },
    labels: { show: false },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  tooltip: {
    theme: 'dark',
    x: { show: false },
  },
  theme: { mode: 'dark' },
  legend: { show: false },
}

const makeCandleSeries = (candles) =>
  (candles || []).map((c) => ({
    x: c.x,
    y: [c.open, c.high, c.low, c.close],
  }))

export default function ApexCandleVolumeChart({ candles, height = 320 }) {
  const series = [
    {
      data: makeCandleSeries(candles),
    },
  ]

  return (
    <div className="rounded-2xl border border-neon-500/10 bg-black/20 p-3">
      <Chart options={baseOptions} series={series} type="candlestick" height={height} />
    </div>
  )
}

