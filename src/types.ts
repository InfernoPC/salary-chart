export type Category = '薪資' | '獎金'
export type Direction = '加項' | '扣項'
export type TaxType = '應稅' | '免稅'

export interface ItemDef {
  name: string
  category: Category
  direction: Direction
  tax_type: TaxType
}

export interface SalaryRecord {
  date: string   // "2026/04"
  name: string
  amount: number // 絕對值
}

export interface MonthItem {
  name: string
  category: Category
  direction: Direction
  tax_type: TaxType
  amount: number       // 絕對值
  signed_amount: number // 正負已處理
}

export interface MonthSummary {
  date: string           // "2026/04"
  year: number
  month: number
  salary_net: number     // 薪資結構淨額（加項-扣項）
  bonus_net: number      // 獎金淨額
  total: number          // 實領合計
  taxable: number        // 應稅合計（正負已處理後加總）
  tax_free: number       // 免稅合計（正負已處理後加總）
  items: MonthItem[]
}

export interface YearSummary {
  year: number
  salary_total: number   // 全年薪資結構合計
  bonus_total: number    // 全年獎金合計
  total: number          // 全年實領合計
  avg_monthly_salary: number // 月均薪資結構（不含獎金）
}

export interface RaiseEntry {
  date: string
  amount: number
  prev_amount: number
  change: number       // 絕對差額
  change_pct: number   // 百分比 %
}

export interface ParseWarning {
  row: number
  message: string
}
