import { useEffect, useRef } from 'react'
import type { Manga } from '@/types'
import { band, tenth, Tooltip } from '@/lib'

interface TileGridProps {
  manga: Manga
}

export function TileGrid({ manga }: TileGridProps) {
  const tooltipRef = useRef<React.ComponentRef<typeof Tooltip>>(null)

  useEffect(() => {
    // Bind tooltip to tiles after render
    const tiles = document.querySelectorAll<HTMLElement>('[data-vol]')
    tiles.forEach((el) => {
      const i = +(el.dataset.vol ?? '0')
      const open = () => tooltipRef.current?.show(el, manga, i)
      el.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') open() })
      el.addEventListener('pointerleave', (e) => { if ((e as PointerEvent).pointerType === 'mouse') tooltipRef.current?.hide() })
      el.addEventListener('click', (e) => {
        const event = e as MouseEvent
        if (tooltipRef.current?.anchor === el && el.matches(':focus-visible') && event.detail === 0) {
          tooltipRef.current?.focus()
        } else open()
      })
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) open() })
      el.addEventListener('blur', (e) => { if ((e as FocusEvent).relatedTarget !== tooltipRef.current?.tip) tooltipRef.current?.hide() })
      el.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.shiftKey && tooltipRef.current?.anchor === el) { e.preventDefault(); tooltipRef.current?.focus() } })
    })
  }, [manga])

  return (
    <>
      <div className="tiles">
        {manga.v.map((v, i) => {
          const [min, c, t] = band(v.score)
          const ink = min >= 6 && min < 9 ? '#0c1110' : 'white'
          return (
            <button
              key={i}
              className="tile"
              data-vol={i}
              aria-label={`Volume ${i + 1}, ${v.score.toFixed(2)}, ${t}`}
              style={{ background: c, color: ink }}
            >
              <small>V{i + 1}</small>
              {tenth(v.score)}
            </button>
          )
        })}
      </div>
      <Tooltip ref={tooltipRef} />
    </>
  )
}