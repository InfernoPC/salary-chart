import { useState } from 'react'
import type { MonthSummary } from '../types'

interface Props { months: MonthSummary[] }

export default function DataTable({ months }: Props) {
  const years = Array.from(new Set(months.map(m => m.year))).sort((a, b) => b - a)
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all')

  const filtered = selectedYear === 'all'
    ? months
    : months.filter(m => m.year === selectedYear)

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-700">明細資料</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedYear('all')}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${selectedYear === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            全部
          </button>
          {years.map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${selectedYear === y ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 text-gray-500 font-medium">月份</th>
              <th className="text-right py-2 pr-4 text-gray-500 font-medium">薪資淨額</th>
              <th className="text-right py-2 pr-4 text-gray-500 font-medium">獎金</th>
              <th className="text-right py-2 pr-4 text-gray-500 font-medium">實領合計</th>
              <th className="text-right py-2 pr-4 text-gray-500 font-medium">應稅</th>
              <th className="text-right py-2 text-gray-500 font-medium">免稅</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.date} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 pr-4 text-gray-700 font-medium">{m.date}</td>
                <td className="py-2 pr-4 text-right text-gray-700">${m.salary_net.toLocaleString()}</td>
                <td className={`py-2 pr-4 text-right ${m.bonus_net > 0 ? 'text-amber-600 font-medium' : 'text-gray-400'}`}>
                  {m.bonus_net > 0 ? `$${m.bonus_net.toLocaleString()}` : '—'}
                </td>
                <td className="py-2 pr-4 text-right text-green-700 font-semibold">${m.total.toLocaleString()}</td>
                <td className="py-2 pr-4 text-right text-gray-600">${m.taxable.toLocaleString()}</td>
                <td className="py-2 text-right text-gray-600">${m.tax_free.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          {filtered.length > 1 && (
            <tfoot>
              <tr className="border-t-2 border-gray-300 bg-gray-50">
                <td className="py-2 pr-4 text-gray-700 font-semibold">小計</td>
                <td className="py-2 pr-4 text-right font-semibold text-gray-700">
                  ${filtered.reduce((s, m) => s + m.salary_net, 0).toLocaleString()}
                </td>
                <td className="py-2 pr-4 text-right font-semibold text-amber-600">
                  ${filtered.reduce((s, m) => s + m.bonus_net, 0).toLocaleString()}
                </td>
                <td className="py-2 pr-4 text-right font-semibold text-green-700">
                  ${filtered.reduce((s, m) => s + m.total, 0).toLocaleString()}
                </td>
                <td className="py-2 pr-4 text-right font-semibold text-gray-600">
                  ${filtered.reduce((s, m) => s + m.taxable, 0).toLocaleString()}
                </td>
                <td className="py-2 text-right font-semibold text-gray-600">
                  ${filtered.reduce((s, m) => s + m.tax_free, 0).toLocaleString()}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
