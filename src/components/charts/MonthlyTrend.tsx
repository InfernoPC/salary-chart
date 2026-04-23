import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import type { MonthSummary } from '../../types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface Props { months: MonthSummary[] }

export default function MonthlyTrend({ months }: Props) {
  const labels = months.map(m => m.date)

  const data = {
    labels,
    datasets: [
      {
        label: '薪資淨額',
        data: months.map(m => m.salary_net),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: '獎金',
        data: months.map(m => m.bonus_net),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245,158,11,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: '實領合計',
        data: months.map(m => m.total),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0)',
        borderDash: [5, 3],
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  }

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
