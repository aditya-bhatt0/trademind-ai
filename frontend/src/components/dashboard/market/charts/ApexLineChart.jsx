import Chart from 'react-apexcharts'

const options = {
  chart: {
    type: 'area',
    toolbar: { show: false },
    zoom: { enabled: false },
    foreColor: '#E5E7EB',
    background: 'transparent',
  },
  dataLabels: { enabled: false },
  stroke: { curve: 'smooth', width: 2 },
  fill: { type: 'gradient', gradient: { shadeIntensity: 0.5, opacityFrom: 0.25, opacityTo: 0.05, stops: [0, 90, 100] } },
  grid: { show: false },
  xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
  yaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
  tooltip: { theme: 'dark' },
}

export default function ApexLineChart({ values = [], color = '#A855F7', height = 150 }) {
  const series = [
    {
      name: 'trend',
      data: values,
    },
  ]

  const opts = {
    ...options,
    colors: [color],
  }

  return (
    <div className="rounded-2xl border border-neon-500/10 bg-black/20 p-2">
      <Chart options={opts} series={series} type="area" height={height} />
    </div>
  )
}

