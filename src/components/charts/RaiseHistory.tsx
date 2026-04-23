import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import type { RaiseEntry } from '../../types'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface Props {
  raises: RaiseEntry[]
  itemName: string
}

export default function RaiseHistory({ raises, itemName }: Props) {
  if (raises.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        尚無「{itemName}」調薪紀錄
      </div>
    )
  }

  const labels = raises.map(r => r.date)

  const data = {
    labels,
    datasets: [
      {
        label: '調薪幅度 %',
        data: raises.map(r => parseFloat(r.change_pct.toFixed(2))),
        backgroundColor: raises.map(r => r.change >= 0 ? 'rgba(16,185,129,0.75)' : 'rgba(239,68,68,0.75)'),
        borderRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const r = raises[ctx.dataIndex]
            return [
              ` 調幅: ${r.change_pct.toFixed(2)}%`,
              ` ${r.prev_amount.toLocaleString()} → ${r.amount.toLocaleString()}`,
              ` 差額: ${r.change >= 0 ? '+' : ''}${r.change.toLocaleString()}`,
            ]
          },
        },
      },
    },
    scales: {
      y: {
        ticks: { callback: (v: any) => `${v}%` },
      },
    },
  }

  return <Bar data={data} options={options} />
}
