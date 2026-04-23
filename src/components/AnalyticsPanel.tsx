import type { MonthSummary, YearSummary, RaiseEntry } from '../types'
import {
  calcYoYGrowth,
  calcCumulativeTotal,
  calcRecentAvgSalary,
  calcCAGR,
  calcRaiseStats,
  calcMonthlyYoY,
  calcPeakTotal,
} from '../utils/calculator'
import { DESCRIPTIONS as D } from '../utils/descriptions'
import Tooltip from './Tooltip'

interface Props {
  months: MonthSummary[]
  years: YearSummary[]
  raises: RaiseEntry[]
  raiseItemName: string
}

function Stat({
  label, value, sub, valueColor = 'text-gray-800', description,
}: {
  label: string
  value: string
  sub?: string
  valueColor?: string
  description?: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-400 uppercase tracking-wide">{label}</span>
        {description && (
          <Tooltip content={description}>
            <span className="text-gray-300 hover:text-gray-500 cursor-default text-xs leading-none select-none">ⓘ</span>
          </Tooltip>
        )}
      </div>
      <span className={`text-lg font-bold ${valueColor}`}>{value}</span>
      {sub && <span className="text-xs text-gray-400">{sub}</span>}
    </div>
  )
}

function Divider() {
  return <div className="w-px bg-gray-200 self-stretch mx-1" />
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="px-6 py-3 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</h3>
      </div>
      <div className="px-6 py-4 flex flex-wrap gap-x-8 gap-y-4">
        {children}
      </div>
    </div>
  )
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      {text}
    </span>
  )
}

const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`
const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`

export default function AnalyticsPanel({ months, years, raises, raiseItemName }: Props) {
  const currentYear = new Date().getFullYear()
  const thisYear = years.find(y => y.year === currentYear)
  const lastYear = years.find(y => y.year === currentYear - 1)
  const yoy = calcYoYGrowth(years)
  const cumulative = calcCumulativeTotal(months)
  const recent3 = calcRecentAvgSalary(months, 3)
  const recent6 = calcRecentAvgSalary(months, 6)
  const cagr = calcCAGR(years)
  const raiseStats = calcRaiseStats(raises)
  const yoyMonths = calcMonthlyYoY(months)
  const latestYoY = yoyMonths.length > 0 ? yoyMonths[yoyMonths.length - 1] : null
  const peak = calcPeakTotal(months)

  const latestSalaryMonth = [...months].reverse().find(m => m.salary_net > 0)
  const latestDeductions = latestSalaryMonth
    ? latestSalaryMonth.items.filter(i => i.direction === '扣項')
    : []
  const totalDeduction = latestDeductions.reduce((s, i) => s + i.amount, 0)
  const grossSalary = latestSalaryMonth
    ? latestSalaryMonth.items.filter(i => i.category === '薪資' && i.direction === '加項').reduce((s, i) => s + i.amount, 0)
    : 0
  const deductionRate = grossSalary > 0 ? (totalDeduction / grossSalary) * 100 : 0
  const bonusRatio = thisYear && thisYear.total > 0
    ? (thisYear.bonus_total / thisYear.total) * 100
    : null

  return (
    <div className="space-y-3">

      {/* ── 年度總覽 ─────────────────────────────── */}
      <Section title="年度總覽">
        <Stat
          label={`${currentYear} 年薪`}
          value={thisYear ? fmt(thisYear.total) : '—'}
          sub={thisYear ? `薪資 ${fmt(thisYear.salary_total)}　獎金 ${fmt(thisYear.bonus_total)}` : undefined}
          description={D.currentYearTotal}
        />
        <Divider />
        <Stat
          label={`${currentYear - 1} 年薪`}
          value={lastYear ? fmt(lastYear.total) : '—'}
          description={D.lastYearTotal}
        />
        <Divider />
        <Stat
          label="YoY 年薪成長"
          value={yoy != null ? fmtPct(yoy) : '—'}
          valueColor={yoy != null ? (yoy >= 0 ? 'text-green-600' : 'text-red-500') : 'text-gray-800'}
          sub={yoy != null ? `${currentYear - 1} → ${currentYear}` : undefined}
          description={D.yoyGrowth}
        />
        <Divider />
        <Stat
          label="年均複合成長率 (CAGR)"
          value={cagr != null ? fmtPct(cagr) : '—'}
          sub={years.length >= 2 ? `${years[0].year}—${years[years.length - 1].year}` : undefined}
          valueColor={cagr != null ? (cagr >= 0 ? 'text-green-600' : 'text-red-500') : 'text-gray-800'}
          description={D.cagr}
        />
        <Divider />
        <Stat
          label="累計總收入"
          value={fmt(cumulative)}
          sub={months.length > 0 ? `${months[0].date} 起` : undefined}
          description={D.cumulative}
        />
        <Divider />
        <Stat
          label="歷史最高月"
          value={peak ? fmt(peak.amount) : '—'}
          sub={peak?.date}
          valueColor="text-amber-600"
          description={D.peakTotal}
        />
      </Section>

      {/* ── 薪資結構分析 ─────────────────────────── */}
      <Section title="薪資結構分析">
        <Stat
          label="近 3 個月均薪"
          value={recent3 != null ? fmt(recent3) : '—'}
          description={D.recent3avg}
        />
        <Divider />
        <Stat
          label="近 6 個月均薪"
          value={recent6 != null ? fmt(recent6) : '—'}
          description={D.recent6avg}
        />
        <Divider />
        <Stat
          label="最近月 YoY"
          value={latestYoY != null ? fmtPct(latestYoY.yoy) : '—'}
          sub={latestYoY?.date}
          valueColor={latestYoY != null ? (latestYoY.yoy >= 0 ? 'text-green-600' : 'text-red-500') : 'text-gray-800'}
          description={D.monthlyYoY}
        />
        <Divider />
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-400 uppercase tracking-wide">最近月扣項</span>
            <Tooltip content={D.latestDeductions}>
              <span className="text-gray-300 hover:text-gray-500 cursor-default text-xs leading-none select-none">ⓘ</span>
            </Tooltip>
          </div>
          <span className="text-lg font-bold text-red-500">
            {latestSalaryMonth ? fmt(totalDeduction) : '—'}
          </span>
          <div className="flex flex-wrap gap-1 mt-0.5">
            {latestDeductions.map(d => (
              <Badge
                key={d.name}
                text={`${d.name} ${fmt(d.amount)}`}
                color="bg-red-50 text-red-600"
              />
            ))}
          </div>
        </div>
        <Divider />
        <Stat
          label="扣除率"
          value={latestSalaryMonth ? `${deductionRate.toFixed(1)}%` : '—'}
          sub="扣項 / 薪資加項"
          valueColor="text-red-500"
          description={D.deductionRate}
        />
        <Divider />
        <Stat
          label={`${currentYear} 獎金佔比`}
          value={bonusRatio != null ? `${bonusRatio.toFixed(1)}%` : '—'}
          sub="獎金 / 年薪合計"
          valueColor="text-amber-600"
          description={D.bonusRatio}
        />
      </Section>

      {/* ── 調薪分析 ─────────────────────────────── */}
      <Section title={`調薪分析 · ${raiseItemName}`}>
        {raiseStats ? (
          <>
            <Stat
              label="調薪次數"
              value={`${raises.length} 次`}
              sub={months.length > 0 ? `${months[0].date} 起` : undefined}
              description={D.raiseCount}
            />
            <Divider />
            <Stat
              label="平均調薪幅度"
              value={fmtPct(raiseStats.avg)}
              valueColor="text-green-600"
              description={D.raiseAvg}
            />
            <Divider />
            <Stat
              label="最大單次調薪"
              value={raiseStats.max ? fmtPct(raiseStats.max.change_pct) : '—'}
              sub={raiseStats.max ? `${raiseStats.max.date}　${fmt(raiseStats.max.prev_amount)} → ${fmt(raiseStats.max.amount)}` : undefined}
              valueColor="text-green-600"
              description={D.raiseMax}
            />
            <Divider />
            <Stat
              label="最小單次調薪"
              value={raiseStats.min ? fmtPct(raiseStats.min.change_pct) : '—'}
              sub={raiseStats.min ? `${raiseStats.min.date}　${fmt(raiseStats.min.prev_amount)} → ${fmt(raiseStats.min.amount)}` : undefined}
              valueColor={raiseStats.min && raiseStats.min.change_pct < 0 ? 'text-red-500' : 'text-green-600'}
              description={D.raiseMin}
            />
            <Divider />
            <Stat
              label="起薪 → 現薪"
              value={(() => {
                const entries = months.flatMap(m => m.items.filter(i => i.name === raiseItemName))
                if (entries.length === 0) return '—'
                return `${fmt(entries[0].amount)} → ${fmt(entries[entries.length - 1].amount)}`
              })()}
              valueColor="text-blue-600"
              description={D.raiseStartToNow}
            />
          </>
        ) : (
          <span className="text-sm text-gray-400">尚無調薪紀錄</span>
        )}
      </Section>
    </div>
  )
}
