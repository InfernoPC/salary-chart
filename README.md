# 個人薪資報表

以 CSV 檔案為資料來源的個人薪資統計與分析工具，所有資料僅存於本機，不上傳任何伺服器。

## 功能

- 月薪趨勢、年薪比較、薪資組成、應稅分析、扣項趨勢、調薪紀錄等六種圖表
- 8 張 KPI 摘要卡片（年薪、YoY 成長、累計收入、歷史最高/低等）
- 右側分析報表：年度總覽、薪資結構分析、調薪分析
- 每個指標旁有 ⓘ 說明，hover 顯示計算公式
- 明細資料表，可按年份篩選

## 資料格式

需要兩個 CSV 檔案：

### `items.csv` — 項目定義（一次設定）

```csv
name,category,direction,tax_type
基本薪資,薪資,加項,應稅
伙食津貼,薪資,加項,免稅
勞保費,薪資,扣項,免稅
年終獎金,獎金,加項,應稅
```

| 欄位 | 可填值 |
|------|--------|
| `category` | `薪資` / `獎金` |
| `direction` | `加項` / `扣項` |
| `tax_type` | `應稅` / `免稅` |

> 扣項金額在 records.csv 填**正整數**，程式自動乘以 -1。

### `records.csv` — 每月流水帳

```csv
date,name,amount
2026/04,基本薪資,12345
2026/04,伙食津貼,1234
2026/04,勞保費,123
2026/02,年終獎金,12345
```

- `date` 格式：`YYYY/MM`
- `name` 必須對應 `items.csv` 中定義的項目
- `amount` 填正整數（絕對值）

## 啟動與關閉

### 第一次使用

```bash
npm install
```

### 啟動

```bash
npm run dev
```

啟動後開啟瀏覽器前往 http://localhost:5173

### 關閉

在終端機按 `Ctrl + C`，出現提示後按 `Y` 確認即可停止。

## 建置（產出靜態檔案）

```bash
npm run build
```

## 技術架構

- React + TypeScript（Vite）
- Chart.js + react-chartjs-2
- PapaParse（CSV 解析）
- Tailwind CSS v4
