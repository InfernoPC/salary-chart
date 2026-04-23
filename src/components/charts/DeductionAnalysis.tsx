import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import type { MonthSummary } from '../../types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const COLORS = [
  '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6',
]

interface Props { months: MonthSummary[] }

export default function DeductionAnalysis({ months }: Props) {
  // 找所有扣項名稱
  const deductNames = Array.from(
    new Set(
      months.flatMap(m => m.items.filter(i => i.direction === '扣項').map(i => i.name))
    )
  )

  const labels = months.map(m => m.date)

  const datasets = deductNames.map((name, idx) => ({
    label: name,
    data: months.map(m => {
      const item = m.items.find(i => i.name === name)
      return item ? item.amount : 0
    }),
    borderColor: COLORS[idx % COLORS.length],
    backgroundColor: 'transparent',
    tension: 0.3,
    pointRadius: 3,
  }))

  const data = { labels, datasets }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      tooltip: {
        callbacks: {
          label: (ctx: any) => ` ${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: {
      y: {
        ticks: { callback: (v: any) => `$${Number(v).toLocaleString()}` },
      },
    },
  }

  return <Line data={data} options={options} />
}
