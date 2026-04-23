import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  content: string   // 說明文字，可含換行 \n
  children: React.ReactNode
}

export default function Tooltip({ content, children }: Props) {
  const [visible, setVisible] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!visible || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const scrollY = window.scrollY
    const scrollX = window.scrollX

    // 預設顯示在下方，若超出視窗右側則往左推
    let left = rect.left + scrollX + rect.width / 2
    let top  = rect.bottom + scrollY + 6

    setPos({ top, left })
  }, [visible])

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        className="inline-flex items-center"
      >
        {children}
      </span>

      {visible && createPortal(
        <div
          ref={tooltipRef}
          style={{ top: pos.top, left: pos.left, transform: 'translateX(-50%)' }}
          className="fixed z-50 max-w-xs bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-xl pointer-events-none"
        >
          {content.split('\n').map((line, i) => (
            <p key={i} className={i > 0 ? 'mt-1 text-gray-300' : ''}>{line}</p>
          ))}
          {/* 小三角 */}
          <div
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0 h-0"
            style={{
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderBottom: '6px solid #111827',
            }}
          />
        </div>,
        document.body
      )}
    </>
  )
}
