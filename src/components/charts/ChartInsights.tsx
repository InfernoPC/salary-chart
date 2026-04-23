import type { MonthSummary, YearSummary, RaiseEntry } from '../../types'
import {
  calcRecentAvgSalary,
  calcCAGR,
  calcRaiseStats,
  calcMonthlyYoY,
} from '../../utils/calculator'
import { DESCRIPTIONS as D } from '../../utils/descriptions'
import Tooltip from '../Tooltip'

interface Props {
  tabId: string
  months: MonthSummary[]
  years: YearSummary[]
  raises: RaiseEntry[]
  raiseItemName: string
}

interface Insight {
  label: string
  value: string
  color?: string
  description?: string
}

const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`
const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`

function InsightBar({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null
  return (
    <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap gap-x-6 gap-y-2">
      {insights.map((ins, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="text-xs text-gray-400">{ins.label}</span>
          {ins.description && (
            <Tooltip content={ins.description}>
              <span className="text-gray-300 hover:text-gray-500 cursor-default text-xs leading-none select-none">ⓘ</span>
            </Tooltip>
          )}
          <span className={`text-sm font-semibold ${ins.color ?? 'text-gray-700'}`}>{ins.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function ChartInsights({ tabId, months, years, raises, raiseItemName }: Props) {
  const insights: Insight[] = []

  if (tabId === 'monthly') {
    const r3  = calcRecentAvgSalary(months, 3)
    const r6  = calcRecentAvgSalary(months, 6)
    const r12 = calcRecentAvgSalary(months, 12)
    const yoyList   = calcMonthlyYoY(months)
    const latestYoY = yoyList.length > 0 ? yoyList[yoyList.length - 1] : null
    const maxMonth  = months.length > 0 ? months.reduce((b, m) => m.total > b.total ? m : b) : null

    if (r3)        insights.push({ label: '近 3 個月均薪', value: fmt(r3),  description: D.recent3avg })
    if (r6)        insights.push({ label: '近 6 個月均薪', value: fmt(r6),  description: D.recent6avg })
    if (r12)       insights.push({ label: '近 12 個月均薪', value: fmt(r12), description: D.recent12avg })
    if (latestYoY) insights.push({
      label: `${latestYoY.date} YoY`,
      value: fmtPct(latestYoY.yoy),
      color: latestYoY.yoy >= 0 ? 'text-emerald-600' : 'text-red-500',
      description: D.monthlyYoY,
    })
    if (maxMonth) insights.push({
      label: '最高月實領',
      value: `${fmt(maxMonth.total)}（${maxMonth.date}）`,
      color: 'text-amber-600',
      description: D.chartPeak,
    })
  }

  if (tabId === 'yearly') {
    const cagr        = calcCAGR(years)
    const totalBonus  = years.reduce((s, y) => s + y.bonus_total, 0)
    const totalSalary = years.reduce((s, y) => s + y.salary_total, 0)
    const grandTotal  = totalSalary + totalBonus
    const maxYear     = years.length > 0 ? years.reduce((b, y) => y.total > b.total ? y : b) : null

    insights.push({ label: '全期總收入',    value: fmt(grandTotal),  description: D.yearlyGrandTotal })
    insights.push({ label: '全期薪資合計',  value: fmt(totalSalary), description: D.yearlySalaryTotal })
    insights.push({ label: '全期獎金合計',  value: fmt(totalBonus),  color: 'text-amber-600', description: D.yearlyBonusTotal })
    if (cagr != null) insights.push({
      label: 'CAGR',
      value: fmtPct(cagr),
      color: cagr >= 0 ? 'text-emerald-600' : 'text-red-500',
      description: D.cagr,
    })
    if (maxYear) insights.push({
      label: '最高年薪',
      value: `${fmt(maxYear.total)}（${maxYear.year}）`,
      color: 'text-amber-600',
      description: D.yearlyMaxYear,
    })
  }

  if (tabId === 'breakdown') {
    const latest = [...months].reverse().find(m => m.salary_net > 0)
    if (latest) {
      const adds  = latest.items.filter(i => i.direction === '加項' && i.category === '薪資')
      const deds  = latest.items.filter(i => i.direction === '扣項')
      const gross = adds.reduce((s, i) => s + i.amount, 0)
      const ded   = deds.reduce((s, i) => s + i.amount, 0)
      insights.push({ label: `${latest.date} 加項合計`, value: fmt(gross), description: D.breakdownGross })
      insights.push({ label: '扣項合計', value: fmt(ded), color: 'text-red-500', description: D.breakdownDed })
      insights.push({ label: '淨薪', value: fmt(latest.salary_net), color: 'text-emerald-600', description: D.breakdownNet })
      if (gross > 0) insights.push({
        label: '扣除率',
        value: `${((ded / gross) * 100).toFixed(1)}%`,
        color: 'text-red-400',
        description: D.deductionRate,
      })
    }
  }

  if (tabId === 'tax') {
    const totalTaxable = months.reduce((s, m) => s + m.taxable, 0)
    const totalTaxFree = months.reduce((s, m) => s + m.tax_free, 0)
    const grand = totalTaxable + totalTaxFree
    insights.push({ label: '全期應稅合計', value: fmt(totalTaxable), color: 'text-red-500',     description: D.taxTotalTaxable })
    insights.push({ label: '全期免稅合計', value: fmt(totalTaxFree), color: 'text-emerald-600', description: D.taxTotalFree })
    if (grand > 0) {
      insights.push({ label: '應稅佔比', value: `${((totalTaxable / grand) * 100).toFixed(1)}%`, description: D.taxTaxableRatio })
      insights.push({ label: '免稅佔比', value: `${((totalTaxFree / grand) * 100).toFixed(1)}%`, description: D.taxFreeRatio })
    }
  }

  if (tabId === 'deduction') {
    const dedMap = new Map<string, number>()
    months.forEach(m => {
      m.items.filter(i => i.direction === '扣項').forEach(i => {
        dedMap.set(i.name, (dedMap.get(i.name) ?? 0) + i.amount)
      })
    })
    const totalDed = [...dedMap.values()].reduce((s, v) => s + v, 0)
    insights.push({ label: '全期扣項合計', value: fmt(totalDed), color: 'text-red-500', description: D.dedTotal })
    dedMap.forEach((amt, name) => {
      insights.push({ label: name, value: fmt(amt), description: D.dedItem })
    })
  }

  if (tabId === 'raise') {
    const stats = calcRaiseStats(raises)
    if (stats) {
      insights.push({ label: '總調薪次數', value: `${raises.length} 次`, description: D.raiseCount })
      insights.push({ label: '平均調幅', value: fmtPct(stats.avg), color: 'text-emerald-600', description: D.raiseAvg })
      if (stats.max) insights.push({
        label: '最大單次',
        value: `${fmtPct(stats.max.change_pct)}（${stats.max.date}）`,
        color: 'text-emerald-600',
        description: D.raiseMax,
      })
      if (stats.min) insights.push({
        label: '最小單次',
        value: `${fmtPct(stats.min.change_pct)}（${stats.min.date}）`,
        color: stats.min.change_pct < 0 ? 'text-red-500' : 'text-emerald-600',
        description: D.raiseMin,
      })
      const entries = months.flatMap(m => m.items.filter(i => i.name === raiseItemName))
      if (entries.length >= 2) {
        const first = entries[0].amount
        const last  = entries[entries.length - 1].amount
        const total = ((last - first) / first) * 100
        insights.push({
          label: '累積調薪幅度',
          value: fmtPct(total),
          color: total >= 0 ? 'text-emerald-600' : 'text-red-500',
          description: D.raiseCumulative,
        })
        insights.push({
          label: '起薪 → 現薪',
          value: `${fmt(first)} → ${fmt(last)}`,
          description: D.raiseStartToNow,
        })
      }
    }
  }

  return <InsightBar insights={insights} />
}
