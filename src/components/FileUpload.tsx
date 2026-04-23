import { useRef } from 'react'

interface Props {
  onItemsLoad: (text: string) => void
  onRecordsLoad: (text: string) => void
  itemsLoaded: boolean
  recordsLoaded: boolean
}

export default function FileUpload({ onItemsLoad, onRecordsLoad, itemsLoaded, recordsLoaded }: Props) {
  const itemsRef = useRef<HTMLInputElement>(null)
  const recordsRef = useRef<HTMLInputElement>(null)

  const readFile = (file: File, cb: (text: string) => void) => {
    const reader = new FileReader()
    reader.onload = e => cb(e.target?.result as string)
    reader.readAsText(file, 'UTF-8')
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">載入資料</h2>
      <div className="flex flex-wrap gap-4">
        {/* items.csv */}
        <div className="flex-1 min-w-48">
          <p className="text-sm text-gray-500 mb-1">
            項目定義 <code className="bg-gray-100 px-1 rounded">items.csv</code>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => itemsRef.current?.click()}
              className={`flex-1 py-2 px-4 rounded-lg border-2 border-dashed text-sm font-medium transition-colors cursor-pointer
                ${itemsLoaded
                  ? 'border-green-400 bg-green-50 text-green-700'
                  : 'border-gray-300 bg-gray-50 text-gray-500 hover:border-blue-400 hover:text-blue-600'}`}
            >
              {itemsLoaded ? '✓ 已載入' : '點選上傳'}
            </button>
            <input
              ref={itemsRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) readFile(f, onItemsLoad)
              }}
            />
          </div>
        </div>

        {/* records.csv */}
        <div className="flex-1 min-w-48">
          <p className="text-sm text-gray-500 mb-1">
            薪資記錄 <code className="bg-gray-100 px-1 rounded">records.csv</code>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => recordsRef.current?.click()}
              className={`flex-1 py-2 px-4 rounded-lg border-2 border-dashed text-sm font-medium transition-colors cursor-pointer
                ${recordsLoaded
                  ? 'border-green-400 bg-green-50 text-green-700'
                  : 'border-gray-300 bg-gray-50 text-gray-500 hover:border-blue-400 hover:text-blue-600'}`}
            >
              {recordsLoaded ? '✓ 已載入' : '點選上傳'}
            </button>
            <input
              ref={recordsRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) readFile(f, onRecordsLoad)
              }}
            />
          </div>
        </div>

        {/* 下載範例 */}
        <div className="flex-1 min-w-48">
          <p className="text-sm text-gray-500 mb-1">範例檔案</p>
          <div className="flex gap-2">
            <a
              href="/sample_items.csv"
              download
              className="flex-1 py-2 px-3 rounded-lg bg-gray-100 text-gray-600 text-sm text-center hover:bg-gray-200 transition-colors"
            >
              下載 items
            </a>
            <a
              href="/sample_records.csv"
              download
              className="flex-1 py-2 px-3 rounded-lg bg-gray-100 text-gray-600 text-sm text-center hover:bg-gray-200 transition-colors"
            >
              下載 records
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
