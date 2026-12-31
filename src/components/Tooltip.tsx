import { useRef, useImperativeHandle, forwardRef, useState, useEffect } from 'react'
import type { Manga } from '@/types'
import { fmt, coverUrl, bookUrl } from '@/lib'

interface TooltipHandle {
  show: (anchor: HTMLElement, manga: Manga, index: number) => void
  hide: () => void
  focus: () => void
  anchor: HTMLElement | null
  tip: HTMLElement | null
}

export const Tooltip = forwardRef<TooltipHandle, {}>((_, ref) => {
  const tipRef = useRef<HTMLAnchorElement>(null)
  const anchorRef = useRef<HTMLElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()
  const [manga, setManga] = useState<Manga | null>(null)
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ left: 0, top: 0, below: false })

  const hide = () => {
    clearTimeout(timerRef.current)
    setVisible(false)
    anchorRef.current?.removeAttribute('aria-expanded')
    anchorRef.current = null
  }

  const leave = () => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(hide, 180)
  }

  const show = (anchor: HTMLElement, m: Manga, i: number) => {
    hide()
    anchorRef.current = anchor
    anchor.setAttribute('aria-expanded', 'true')
    setManga(m)
    setIndex(i)
    setVisible(true)

    const r = anchor.getBoundingClientRect()
    const tip = tipRef.current
    if (!tip) return

    // Position after render
    requestAnimationFrame(() => {
      const h = tip.offsetHeight
      const w = tip.offsetWidth
      const up = r.top > h + 10
      setPosition({
        left: Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + (r.width - w) / 2)),
        top: Math.max(6, Math.min(window.innerHeight - h - 6, up ? r.top - h - 6 : r.bottom + 6)),
        below: !up,
      })
    })
  }

  const focus = () => {
    tipRef.current?.focus()
  }

  useImperativeHandle(ref, () => ({
    show,
    hide,
    focus,
    get anchor() { return anchorRef.current },
    get tip() { return tipRef.current },
  }))

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!tipRef.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest('[data-vol]')) {
        hide()
      }
    }
    const handleScroll = () => hide()
    const handleResize = () => hide()
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        anchorRef.current?.focus()
        hide()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  if (!visible || !manga) return null

  const v = manga.v[index]
  const { score, count, year, pages, subtitle } = v

  const className = `tip${position.below ? ' below' : ''}`

  return (
    <a
      ref={tipRef}
      className={className}
      target="_blank"
      rel="noopener"
      href={bookUrl(v)}
      id="volume-detail"
      style={{ left: position.left, top: position.top }}
      onPointerEnter={() => clearTimeout(timerRef.current)}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') leave() }}
      onFocus={() => clearTimeout(timerRef.current)}
      onBlur={hide}
    >
      <img src={coverUrl(v)} alt="" />
      <div>
        <strong>{subtitle || `Volume ${index + 1}`}</strong>
        <div className="sub">{manga.title} · Vol. {index + 1}</div>
        <div>★ <b>{score.toFixed(2)}/10</b></div>
        <div className="sub">Goodreads {manga.raw![index].toFixed(2)}/5 · {fmt(count)} ratings</div>
        <div className="sub">{[year, pages ? pages + ' pages' : ''].filter(Boolean).join(' · ')}</div>
        <span>View on Goodreads ↗</span>
      </div>
    </a>
  )
})

Tooltip.displayName = 'Tooltip'