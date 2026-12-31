import { useEffect, useRef } from 'react'
import type { Manga } from '@/types'
import { coverUrl, Tooltip } from '@/lib'

interface VolumeCoversProps {
  manga: Manga
}

export function VolumeCovers({ manga }: VolumeCoversProps) {
  const tooltipRef = useRef<React.ComponentRef<typeof Tooltip>>(null)

  useEffect(() => {
    const volumes = document.querySelectorAll<HTMLElement>('[data-vol]')
    volumes.forEach((el) => {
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
      <div className="grid gallery">
        {manga.v.map((v, i) => (
          <button key={i} className="volume" data-vol={i} aria-label={`${manga.title} Volume ${i + 1}`}>
            <img width="420" height="630" loading="lazy" src={coverUrl(v)} alt={`${manga.title} Vol. ${i + 1}`} />
            <span>Vol. {i + 1}</span>
          </button>
        ))}
      </div>
      <Tooltip ref={tooltipRef} />
    </>
  )
}