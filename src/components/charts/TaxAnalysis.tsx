import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import type { MonthSummary } from '../../types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface Props { months: MonthSummary[] }

export default function TaxAnalysis({ months }: Props) {
  // 只取有薪資的月份
  const salary = months.filter(m => m.salary_net !== 0)
  const labels = salary.map(m => m.date)

  const data = {
    labels,
    datasets: [
      {
        label: '應稅合計',
        data: salary.map(m => m.taxable),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: '免稅合計',
        data: salary.map(m => m.tax_free),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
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
