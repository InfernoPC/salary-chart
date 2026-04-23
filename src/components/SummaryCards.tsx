import Tooltip from './Tooltip'

export interface CardData {
  label: string
  value: string
  sub?: string
  trend?: 'up' | 'down' | 'neutral'
  trendLabel?: string
  accent?: 'blue' | 'green' | 'purple' | 'amber' | 'red' | 'teal'
  description?: string   // tooltip 說明
}

interface Props {
  cards: CardData[]
}

const accentStyles: Record<NonNullable<CardData['accent']>, { bg: string; bar: string }> = {
  blue:   { bg: 'bg-white', bar: 'bg-blue-500' },
  green:  { bg: 'bg-white', bar: 'bg-emerald-500' },
  purple: { bg: 'bg-white', bar: 'bg-violet-500' },
  amber:  { bg: 'bg-white', bar: 'bg-amber-400' },
  red:    { bg: 'bg-white', bar: 'bg-red-400' },
  teal:   { bg: 'bg-white', bar: 'bg-teal-500' },
}

const trendBadge: Record<NonNullable<CardData['trend']>, { icon: string; cls: string }> = {
  up:      { icon: '▲', cls: 'text-emerald-600 bg-emerald-50' },
  down:    { icon: '▼', cls: 'text-red-500 bg-red-50' },
  neutral: { icon: '─', cls: 'text-gray-400 bg-gray-100' },
}

export default function SummaryCards({ cards }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c, i) => {
        const style = accentStyles[c.accent ?? 'blue']
        const badge = c.trend ? trendBadge[c.trend] : null
        return (
          <div key={i} className={`${style.bg} rounded-xl shadow-sm border border-gray-100 overflow-hidden`}>
            <div className={`h-1 ${style.bar}`} />
            <div className="px-4 py-3">
              <div className="flex items-center gap-1 mb-1">
                <p className="text-xs text-gray-400 uppercase tracking-wider">{c.label}</p>
                {c.description && (
                  <Tooltip content={c.description}>
                    <span className="text-gray-300 hover:text-gray-500 cursor-default text-xs leading-none select-none">ⓘ</span>
                  </Tooltip>
                )}
              </div>
              <p className="text-xl font-bold text-gray-800 leading-tight">{c.value}</p>
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                {badge && (
                  <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${badge.cls}`}>
                    {badge.icon} {c.trendLabel}
                  </span>
                )}
                {c.sub && (
                  <span className="text-xs text-gray-400">{c.sub}</span>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
