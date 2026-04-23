import Papa from 'papaparse'
import type { ItemDef, SalaryRecord, ParseWarning, Category, Direction, TaxType } from '../types'

export interface ParseItemsResult {
  items: ItemDef[]
  warnings: ParseWarning[]
}

export interface ParseRecordsResult {
  records: SalaryRecord[]
  warnings: ParseWarning[]
}

const VALID_CATEGORIES: Category[] = ['薪資', '獎金']
const VALID_DIRECTIONS: Direction[] = ['加項', '扣項']
const VALID_TAX_TYPES: TaxType[] = ['應稅', '免稅']

export function parseItems(csvText: string): ParseItemsResult {
  const warnings: ParseWarning[] = []
  const result = Papa.parse<Record<string, string>>(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
  })

  const items: ItemDef[] = []

  result.data.forEach((row, i) => {
    const rowNum = i + 2 // header is row 1
    const { name, category, direction, tax_type } = row

    if (!name?.trim()) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：name 欄位為空，跳過` })
      return
    }
    if (!VALID_CATEGORIES.includes(category as Category)) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：category "${category}" 無效，應為 薪資 或 獎金` })
      return
    }
    if (!VALID_DIRECTIONS.includes(direction as Direction)) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：direction "${direction}" 無效，應為 加項 或 扣項` })
      return
    }
    if (!VALID_TAX_TYPES.includes(tax_type as TaxType)) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：tax_type "${tax_type}" 無效，應為 應稅 或 免稅` })
      return
    }

    items.push({
      name: name.trim(),
      category: category as Category,
      direction: direction as Direction,
      tax_type: tax_type as TaxType,
    })
  })

  return { items, warnings }
}

export function parseRecords(csvText: string, itemDefs: ItemDef[]): ParseRecordsResult {
  const warnings: ParseWarning[] = []
  const itemNames = new Set(itemDefs.map(i => i.name))

  const result = Papa.parse<Record<string, string>>(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
  })

  const records: SalaryRecord[] = []

  result.data.forEach((row, i) => {
    const rowNum = i + 2
    const { date, name, amount } = row

    if (!date?.trim() || !name?.trim() || !amount?.trim()) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：欄位不完整，跳過` })
      return
    }

    // 驗證日期格式 YYYY/MM
    if (!/^\d{4}\/\d{2}$/.test(date.trim())) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：date "${date}" 格式應為 YYYY/MM` })
      return
    }

    const amt = parseFloat(amount)
    if (isNaN(amt) || amt < 0) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：amount "${amount}" 應為非負數字` })
      return
    }

    if (!itemNames.has(name.trim())) {
      warnings.push({ row: rowNum, message: `第 ${rowNum} 行：項目 "${name}" 未在 items.csv 中定義` })
      return
    }

    records.push({
      date: date.trim(),
      name: name.trim(),
      amount: amt,
    })
  })

  return { records, warnings }
}
