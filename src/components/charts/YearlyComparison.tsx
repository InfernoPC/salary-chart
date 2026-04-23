import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import type { YearSummary } from '../../types'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface Props { years: YearSummary[] }

export default function YearlyComparison({ years }: Props) {
  const labels = years.map(y => `${y.year} 年`)

  const data = {
    labels,
    datasets: [
      {
        label: '薪資合計',
        data: years.map(y => y.salary_total),
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderRadius: 6,
      },
      {
        label: '獎金合計',
        data: years.map(y => y.bonus_total),
        backgroundColor: 'rgba(245,158,11,0.7)',
        borderRadius: 6,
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
          afterBody: (items: any[]) => {
            const idx = items[0]?.dataIndex
            if (idx == null) return []
            const total = years[idx].total
            return [`合計: $${total.toLocaleString()}`]
          },
        },
      },
    },
    scales: {
      y: {
        ticks: { callback: (v: any) => `$${Number(v).toLocaleString()}` },
      },
    },
  }

  return <Bar data={data} options={options} />
}
