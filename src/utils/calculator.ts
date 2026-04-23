import type {
  ItemDef,
  SalaryRecord,
  MonthSummary,
  MonthItem,
  YearSummary,
  RaiseEntry,
} from '../types'

export function calcMonthSummaries(
  itemDefs: ItemDef[],
  records: SalaryRecord[]
): MonthSummary[] {
  const itemMap = new Map<string, ItemDef>()
  itemDefs.forEach(item => itemMap.set(item.name, item))

  // 按月份分組
  const byMonth = new Map<string, SalaryRecord[]>()
  records.forEach(r => {
    if (!byMonth.has(r.date)) byMonth.set(r.date, [])
    byMonth.get(r.date)!.push(r)
  })

  const summaries: MonthSummary[] = []

  byMonth.forEach((monthRecords, date) => {
    const [yearStr, monthStr] = date.split('/')
    const year = parseInt(yearStr)
    const month = parseInt(monthStr)

    const items: MonthItem[] = monthRecords.map(r => {
      const def = itemMap.get(r.name)!
      const signed = def.direction === '加項' ? r.amount : -r.amount
      return {
        name: r.name,
        category: def.category,
        direction: def.direction,
        tax_type: def.tax_type,
        amount: r.amount,
        signed_amount: signed,
      }
    })

    const salary_net = items
      .filter(i => i.category === '薪資')
      .reduce((s, i) => s + i.signed_amount, 0)

    const bonus_net = items
      .filter(i => i.category === '獎金')
      .reduce((s, i) => s + i.signed_amount, 0)

    const taxable = items
      .filter(i => i.tax_type === '應稅')
      .reduce((s, i) => s + i.signed_amount, 0)

    const tax_free = items
      .filter(i => i.tax_type === '免稅')
      .reduce((s, i) => s + i.signed_amount, 0)

    summaries.push({
      date,
      year,
      month,
      salary_net,
      bonus_net,
      total: salary_net + bonus_net,
      taxable,
      tax_free,
      items,
    })
  })

  // 按日期升冪排序
  summaries.sort((a, b) => a.date.localeCompare(b.date))

  return summaries
}

export function calcYearlySummaries(months: MonthSummary[]): YearSummary[] {
  const byYear = new Map<number, MonthSummary[]>()
  months.forEach(m => {
    if (!byYear.has(m.year)) byYear.set(m.year, [])
    byYear.get(m.year)!.push(m)
  })

  const result: YearSummary[] = []

  byYear.forEach((yearMonths, year) => {
    const salary_total = yearMonths.reduce((s, m) => s + m.salary_net, 0)
    const bonus_total = yearMonths.reduce((s, m) => s + m.bonus_net, 0)
    const salaryMonths = yearMonths.filter(m => m.salary_net !== 0)

    result.push({
      year,
      salary_total,
      bonus_total,
      total: salary_total + bonus_total,
      avg_monthly_salary: salaryMonths.length > 0
        ? salary_total / salaryMonths.length
        : 0,
    })
  })

  result.sort((a, b) => a.year - b.year)
  return result
}

export function calcRaiseHistory(
  months: MonthSummary[],
  targetItemName: string
): RaiseEntry[] {
  // 找出每月該項目的金額
  const entries: { date: string; amount: number }[] = []

  months.forEach(m => {
    const item = m.items.find(i => i.name === targetItemName)
    if (item) entries.push({ date: m.date, amount: item.amount })
  })

  const raises: RaiseEntry[] = []
  for (let i = 1; i < entries.length; i++) {
    const prev = entries[i - 1]
    const curr = entries[i]
    if (curr.amount !== prev.amount) {
      raises.push({
        date: curr.date,
        amount: curr.amount,
        prev_amount: prev.amount,
        change: curr.amount - prev.amount,
        change_pct: prev.amount > 0
          ? ((curr.amount - prev.amount) / prev.amount) * 100
          : 0,
      })
    }
  }

  return raises
}

// ─── 分析函式 ─────────────────────────────────────────

/** 歷史最高月實領（含獎金） */
export function calcPeakTotal(months: MonthSummary[]): { amount: number; date: string } | null {
  if (months.length === 0) return null
  const peak = months.reduce((best, m) => m.total > best.total ? m : best)
  return { amount: peak.total, date: peak.date }
}

/** 歷史最低薪資淨額（排除獎金，且必須 > 0） */
export function calcLowestSalary(months: MonthSummary[]): { amount: number; date: string } | null {
  const valid = months.filter(m => m.salary_net > 0)
  if (valid.length === 0) return null
  const lowest = valid.reduce((best, m) => m.salary_net < best.salary_net ? m : best)
  return { amount: lowest.salary_net, date: lowest.date }
}

/** 今年 vs 去年 年薪成長率 */
export function calcYoYGrowth(years: YearSummary[]): number | null {
  const currentYear = new Date().getFullYear()
  const thisYear = years.find(y => y.year === currentYear)
  const lastYear = years.find(y => y.year === currentYear - 1)
  if (!thisYear || !lastYear || lastYear.total === 0) return null
  return ((thisYear.total - lastYear.total) / lastYear.total) * 100
}

/** 累計總收入 */
export function calcCumulativeTotal(months: MonthSummary[]): number {
  return months.reduce((s, m) => s + m.total, 0)
}

/** 最近 N 個月平均薪資淨額 */
export function calcRecentAvgSalary(months: MonthSummary[], n = 3): number | null {
  const salaryMonths = months.filter(m => m.salary_net > 0)
  if (salaryMonths.length === 0) return null
  const recent = salaryMonths.slice(-n)
  return recent.reduce((s, m) => s + m.salary_net, 0) / recent.length
}

/** 年均成長率（CAGR of total） */
export function calcCAGR(years: YearSummary[]): number | null {
  if (years.length < 2) return null
  const first = years[0].total
  const last = years[years.length - 1].total
  const n = years.length - 1
  if (first <= 0) return null
  return (Math.pow(last / first, 1 / n) - 1) * 100
}

/** 調薪統計：平均幅度、最大、最小 */
export function calcRaiseStats(raises: RaiseEntry[]): {
  avg: number; max: RaiseEntry | null; min: RaiseEntry | null
} | null {
  if (raises.length === 0) return null
  const avg = raises.reduce((s, r) => s + r.change_pct, 0) / raises.length
  const max = raises.reduce((best, r) => r.change_pct > best.change_pct ? r : best)
  const min = raises.reduce((best, r) => r.change_pct < best.change_pct ? r : best)
  return { avg, max, min }
}

/** 月薪 YoY：當月 vs 去年同月 */
export function calcMonthlyYoY(months: MonthSummary[]): { date: string; yoy: number }[] {
  return months
    .map(m => {
      const prevDate = `${m.year - 1}/${String(m.month).padStart(2, '0')}`
      const prev = months.find(p => p.date === prevDate)
      if (!prev || prev.salary_net === 0) return null
      return {
        date: m.date,
        yoy: ((m.salary_net - prev.salary_net) / prev.salary_net) * 100,
      }
    })
    .filter((x): x is { date: string; yoy: number } => x !== null)
}

export function getLatestMonthSalary(months: MonthSummary[]): number {
  if (months.length === 0) return 0
  // 找最後一個有薪資的月份
  for (let i = months.length - 1; i >= 0; i--) {
    if (months[i].salary_net !== 0) return months[i].salary_net
  }
  return 0
}

export function calcOverallGrowthPct(
  months: MonthSummary[],
  targetItemName: string
): number | null {
  const entries: number[] = []
  months.forEach(m => {
    const item = m.items.find(i => i.name === targetItemName)
    if (item) entries.push(item.amount)
  })
  if (entries.length < 2) return null
  const first = entries[0]
  const last = entries[entries.length - 1]
  return first > 0 ? ((last - first) / first) * 100 : null
}
