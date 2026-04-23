import { useState, useEffect, useMemo } from 'react'
import FileUpload from './components/FileUpload'
import SummaryCards from './components/SummaryCards'
import type { CardData } from './components/SummaryCards'
import AnalyticsPanel from './components/AnalyticsPanel'
import DataTable from './components/DataTable'
import MonthlyTrend from './components/charts/MonthlyTrend'
import YearlyComparison from './components/charts/YearlyComparison'
import SalaryBreakdown from './components/charts/SalaryBreakdown'
import TaxAnalysis from './components/charts/TaxAnalysis'
import DeductionAnalysis from './components/charts/DeductionAnalysis'
import RaiseHistory from './components/charts/RaiseHistory'
import ChartInsights from './components/charts/ChartInsights'
import { parseItems, parseRecords } from './utils/parser'
import {
  calcMonthSummaries,
  calcYearlySummaries,
  calcRaiseHistory,
  getLatestMonthSalary,
  calcOverallGrowthPct,
  calcYoYGrowth,
  calcCumulativeTotal,
  calcPeakTotal,
  calcLowestSalary,
} from './utils/calculator'
import type { MonthSummary, YearSummary, RaiseEntry, ParseWarning } from './types'
import { DESCRIPTIONS as D } from './utils/descriptions'

type TabId = 'monthly' | 'yearly' | 'breakdown' | 'tax' | 'deduction' | 'raise'

const TABS: { id: TabId; label: string }[] = [
  { id: 'monthly',   label: '月薪趨勢' },
  { id: 'yearly',    label: '年薪比較' },
  { id: 'breakdown', label: '薪資組成' },
  { id: 'tax',       label: '應稅分析' },
  { id: 'deduction', label: '扣項趨勢' },
  { id: 'raise',     label: '調薪紀錄' },
]

const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`

export default function App() {
  const [itemsText, setItemsText]     = useState<string | null>(null)
  const [recordsText, setRecordsText] = useState<string | null>(null)
  const [activeTab, setActiveTab]     = useState<TabId>('monthly')
  const [warnings, setWarnings]       = useState<ParseWarning[]>([])

  const { months, years, raises, raiseItemName } = useMemo(() => {
    if (!itemsText || !recordsText)
      return { months: [] as MonthSummary[], years: [] as YearSummary[], raises: [] as RaiseEntry[], raiseItemName: '基本薪資' }
    const { items }   = parseItems(itemsText)
    const { records } = parseRecords(recordsText, items)
    const months      = calcMonthSummaries(items, records)
    const years       = calcYearlySummaries(months)
    const firstAdd    = items.find(i => i.direction === '加項' && i.category === '薪資')
    const raiseItemName = firstAdd?.name ?? '基本薪資'
    const raises      = calcRaiseHistory(months, raiseItemName)
    return { months, years, raises, raiseItemName }
  }, [itemsText, recordsText])

  useEffect(() => {
    if (!itemsText || !recordsText) { setWarnings([]); return }
    const { items, warnings: iw } = parseItems(itemsText)
    const { warnings: rw }        = parseRecords(recordsText, items)
    setWarnings([...iw, ...rw])
  }, [itemsText, recordsText])

  const ready       = months.length > 0
  const currentYear = new Date().getFullYear()
  const thisYear    = years.find(y => y.year === currentYear)
  const lastYear    = years.find(y => y.year === currentYear - 1)
  const latestSalary = getLatestMonthSalary(months)
  const growthPct   = calcOverallGrowthPct(months, raiseItemName)
  const yoy         = calcYoYGrowth(years)
  const cumulative  = calcCumulativeTotal(months)
  const peak        = calcPeakTotal(months)
  const lowest      = calcLowestSalary(months)

  const cards: CardData[] = ready ? [
    {
      label: `${currentYear} 年薪`,
      value: thisYear ? fmt(thisYear.total) : '—',
      sub: thisYear ? `薪資 ${fmt(thisYear.salary_total)}　獎金 ${fmt(thisYear.bonus_total)}` : undefined,
      accent: 'blue',
      description: D.currentYearTotal,
    },
    {
      label: 'YoY 年薪成長',
      value: yoy != null ? `${yoy >= 0 ? '+' : ''}${yoy.toFixed(1)}%` : '—',
      sub: yoy != null ? `vs ${currentYear - 1} 年 ${lastYear ? fmt(lastYear.total) : ''}` : undefined,
      trend: yoy == null ? undefined : yoy > 0 ? 'up' : yoy < 0 ? 'down' : 'neutral',
      trendLabel: yoy != null ? `${yoy >= 0 ? '+' : ''}${yoy.toFixed(1)}%` : undefined,
      accent: yoy != null && yoy < 0 ? 'red' : 'green',
      description: D.yoyGrowth,
    },
    {
      label: '最近月薪淨額',
      value: fmt(latestSalary),
      sub: months.length > 0 ? months[months.length - 1].date : undefined,
      accent: 'teal',
      description: D.latestSalary,
    },
    {
      label: '累計總收入',
      value: fmt(cumulative),
      sub: months.length > 0 ? `${months[0].date} 起，共 ${months.length} 個月` : undefined,
      accent: 'purple',
      description: D.cumulative,
    },
    {
      label: `${raiseItemName} 總成長`,
      value: growthPct != null ? `${growthPct.toFixed(1)}%` : '—',
      sub: raises.length > 0 ? `共調薪 ${raises.length} 次` : '尚無調薪紀錄',
      trend: growthPct == null ? undefined : growthPct > 0 ? 'up' : 'neutral',
      trendLabel: growthPct != null ? `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(1)}%` : undefined,
      accent: 'amber',
      description: D.overallGrowth,
    },
    {
      label: '歷史最高月實領',
      value: peak ? fmt(peak.amount) : '—',
      sub: peak?.date,
      accent: 'amber',
      description: D.peakTotal,
    },
    {
      label: '歷史最低月薪',
      value: lowest ? fmt(lowest.amount) : '—',
      sub: lowest?.date,
      accent: 'red',
      description: D.lowestSalary,
    },
    {
      label: '月均薪資（全期）',
      value: (() => {
        const sm = months.filter(m => m.salary_net > 0)
        if (!sm.length) return '—'
        return fmt(sm.reduce((s, m) => s + m.salary_net, 0) / sm.length)
      })(),
      sub: `${months.filter(m => m.salary_net > 0).length} 個月薪資月份`,
      accent: 'blue',
      description: D.avgMonthlySalary,
    },
  ] : []

  const dateRange = ready
    ? `${months[0].date} — ${months[months.length - 1].date}`
    : ''

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">個人薪資報表</h1>
            {ready && (
              <p className="text-sm text-gray-400 mt-0.5">資料區間：{dateRange}　·　共 {months.length} 個月</p>
            )}
          </div>
          <div className="shrink-0">
            <FileUpload
              onItemsLoad={setItemsText}
              onRecordsLoad={setRecordsText}
              itemsLoaded={!!itemsText}
              recordsLoaded={!!recordsText}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">

        {/* 警告 */}
        {warnings.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
            <p className="text-amber-800 font-semibold text-sm mb-1">解析警告</p>
            {warnings.map((w, i) => (
              <p key={i} className="text-amber-700 text-xs">{w.message}</p>
            ))}
          </div>
        )}

        {/* 尚未載入 */}
        {!ready && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center text-gray-400">
            <p className="text-5xl mb-4">📂</p>
            <p className="text-lg font-semibold text-gray-500">請上傳 items.csv 與 records.csv</p>
            <p className="text-sm mt-2">可先從上方「下載範例」取得測試資料</p>
          </div>
        )}

        {ready && (
          <>
            {/* ── KPI 卡片 8 張 ─────────────────── */}
            <SummaryCards cards={cards} />

            {/* ── 主內容：左欄圖表 + 右欄報表（大螢幕並排） ─── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

              {/* 左：圖表區（佔 2/3） */}
              <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                {/* Tabs */}
                <div className="flex gap-0 mb-5 border-b border-gray-200 overflow-x-auto">
                  {TABS.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors -mb-px
                        ${activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300'}`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* 圖表 */}
                <div className="min-h-72">
                  {activeTab === 'monthly'   && <MonthlyTrend months={months} />}
                  {activeTab === 'yearly'    && <YearlyComparison years={years} />}
                  {activeTab === 'breakdown' && <SalaryBreakdown months={months} />}
                  {activeTab === 'tax'       && <TaxAnalysis months={months} />}
                  {activeTab === 'deduction' && <DeductionAnalysis months={months} />}
                  {activeTab === 'raise'     && <RaiseHistory raises={raises} itemName={raiseItemName} />}
                </div>

                {/* 圖表底部 Insights */}
                <ChartInsights
                  tabId={activeTab}
                  months={months}
                  years={years}
                  raises={raises}
                  raiseItemName={raiseItemName}
                />
              </div>

              {/* 右：分析報表（佔 1/3） */}
              <div className="xl:col-span-1">
                <AnalyticsPanel
                  months={months}
                  years={years}
                  raises={raises}
                  raiseItemName={raiseItemName}
                />
              </div>
            </div>

            {/* ── 明細資料表 ────────────────────── */}
            <DataTable months={months} />
          </>
        )}
      </main>

      {/* Footer */}
      {ready && (
        <footer className="max-w-7xl mx-auto px-6 py-4 text-xs text-gray-300 text-right">
          個人薪資報表 · 資料僅存於本機，不上傳任何伺服器
        </footer>
      )}
    </div>
  )
}
