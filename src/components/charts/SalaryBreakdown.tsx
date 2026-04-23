import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import type { MonthSummary } from '../../types'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

// 固定色盤
const COLORS = [
  'rgba(59,130,246,0.8)',
  'rgba(16,185,129,0.8)',
  'rgba(245,158,11,0.8)',
  'rgba(239,68,68,0.8)',
  'rgba(139,92,246,0.8)',
  'rgba(236,72,153,0.8)',
  'rgba(20,184,166,0.8)',
  'rgba(251,146,60,0.8)',
]

interface Props { months: MonthSummary[] }

export default function SalaryBreakdown({ months }: Props) {
  // 收集所有加項項目名稱（扣項用負色顯示）
  const allItems = Array.from(
    new Set(months.flatMap(m => m.items.map(i => i.name)))
  )

  const labels = months.map(m => m.date)

  const datasets = allItems.map((name, idx) => ({
    label: name,
    data: months.map(m => {
      const item = m.items.find(i => i.name === name)
      return item ? item.signed_amount : 0
    }),
    backgroundColor: COLORS[idx % COLORS.length],
    borderRadius: 4,
    stack: 'stack',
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
      x: { stacked: true },
      y: {
        stacked: true,
        ticks: { callback: (v: any) => `$${Number(v).toLocaleString()}` },
      },
    },
  }

  return <Bar data={data} options={options} />
}
