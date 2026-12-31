import { useEffect, useRef, useState, useCallback } from 'react'
import type { Manga } from '@/types'
import { fmt, bookUrl } from '@/lib'
import { up, down, comparisonColors } from '@/lib/chartConstants'

interface ChartProps {
  manga: Manga | Manga[]
  compare?: boolean
}

export function Chart({ manga, compare = false }: ChartProps) {
  const ms = Array.isArray(manga) ? manga : [manga]
  const containerRef = useRef<HTMLDivElement>(null)
  const [svgContent, setSvgContent] = useState('')
  const [detailHtml, setDetailHtml] = useState('')
  const [dimensions, setDimensions] = useState({ w: 800, h: 310, n: 10, low: 0, high: 10 })

  const calculateDimensions = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const n = Math.max(...ms.map((m) => m.v.length))
    const low = Math.floor(Math.min(...ms.flatMap((m) => m.v.map((v: { score: number }) => v.score))) * 5) / 5
    const high = Math.ceil(Math.max(...ms.map((m) => m.peak!)) * 5) / 5
    const w = container.clientWidth
    const h = w < 540 ? 225 : 310
    setDimensions({ w, h, n, low: low === high ? low - 0.2 : low, high: low === high ? high + 0.2 : high })
  }, [ms])

  const x = useCallback((i: number) => {
    const { w, n } = dimensions
    return 40 + i * (w - 58) / Math.max(1, n - 1)
  }, [dimensions])

  const y = useCallback((v: number) => {
    const { h, low, high } = dimensions
    return 15 + (high - v) * (h - 48) / (high - low)
  }, [dimensions])

  const renderChart = useCallback(() => {
    const { w, h, n, low, high } = dimensions
    if (!w) return

    let svg = ''

    for (let j = 0; j <= 4; j++) {
      const v = low + (high - low) * j / 4
      svg += `<path d="M37 ${y(v)}H${w - 10}" stroke="#33363e"/><text x="0" y="${y(v) + 4}">${v.toFixed(2)}</text>`
    }

    const ticks = Math.max(1, Math.min(n - 1, Math.floor(w / 62)))
    for (let i = 0; i <= (n === 1 ? 0 : ticks); i++) {
      const j = Math.round(i * (n - 1) / ticks)
      svg += `<text text-anchor="middle" x="${x(j)}" y="${h - 7}">${j + 1}</text>`
    }

    ms.forEach((m, k) => {
      const base = y(m.avg!)
      const stop = (high - m.avg!) / (high - low)
      const points = m.v.map((v: { score: number }, i: number) => [x(i), y(v.score)].join(',')).join(' ')

      if (ms.length > 1) {
        const color = comparisonColors[k]
        svg += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`
        svg += m.v.map((v: { score: number }, i: number) => `<circle cx="${x(i)}" cy="${y(v.score)}" r="${w / n > 10 ? 3 : 1.6}" fill="${color}"/>`).join('')
        return
      }

      const gradient = (id: string, stops: [string, string, number][]) =>
        `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="15" y2="${h - 33}">${stops.map(([offset, color, alpha]) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</linearGradient>`

      svg += '<defs>' + gradient('line', [['0', up, 1], [String(stop), up, 1], [String(stop), down, 1], ['1', down, 1]]) + gradient('shade', [['0', up, 0.4], [String(stop), up, 0.07], [String(stop), down, 0.07], ['1', down, 0.4]]) + '</defs>'

      const flat = m.v.every((v: { score: number }) => Math.abs(v.score - m.avg!) < 1e-8)
      svg += `<polygon points="${x(0)},${base} ${points} ${x(m.v.length - 1)},${base}" fill="url(#shade${k})" opacity="${ms.length === 1 ? 1 : 0.5}"/>
        <path d="M37 ${base}H${w - 10}" stroke="#c1c6ce" opacity=".8" stroke-dasharray="${k ? '7 5' : '2 4'}"/>
        <polyline points="${points}" fill="none" stroke="${flat ? '#c1c6ce' : `url(#line${k})`}" stroke-width="2.4" stroke-dasharray="${k ? '7 4' : 'none'}" stroke-linejoin="round"/>`
      svg += m.v.map((v: { score: number }, i: number) => `<circle cx="${x(i)}" cy="${y(v.score)}" r="${i === m.v.length - 1 ? 3.5 : w / n > 16 ? 2 : 1}" fill="${Math.abs(v.score - m.avg!) < 1e-8 ? '#c1c6ce' : v.score > m.avg! ? up : down}"/>`).join('')
    })

    const endings = ms.map((m, k) =>
      `<div class="ending"><i style="border-top-style:solid;color:${compare ? comparisonColors[k] : 'inherit'}"></i>${compare ? m.title + ' · ' : ''}Avg ${m.avg!.toFixed(2)} · ${m.v.length > 1 ? 'Last ' + m.v.at(-1)!.score.toFixed(2) : 'Single volume'}</div>`
    ).join('')

    setSvgContent(`${endings}${ms.length === 1 ? `<div class="dim guide"><span style="color:${up}">● Above average</span> &nbsp; <span style="color:${down}">● Below average</span></div>` : ''}<svg class="plot chart" tabindex="0" role="slider" aria-label="Volume number" aria-valuemin="1" aria-valuemax="${n}" viewBox="0 0 ${w} ${h}" fill="#b5b7c1" font-size="11">${svg}<path id="cursor" stroke="white" opacity=".65" stroke-dasharray="4 4"/></svg><div class="dim" style="text-align:center">Volume</div>`)
  }, [dimensions, ms, compare, x, y])

  useEffect(() => {
    calculateDimensions()
    window.addEventListener('resize', calculateDimensions)
    return () => window.removeEventListener('resize', calculateDimensions)
  }, [calculateDimensions])

  useEffect(() => {
    renderChart()
  }, [renderChart])

  const show = useCallback((i: number) => {
    const n = dimensions.n
    const clamped = Math.min(n - 1, Math.max(i, 0))
    const detailHtml = ms.map((m) => m.v[clamped] ? (
      `<strong>${m.title} · Vol. ${clamped + 1}</strong> &nbsp; ★ ${m.v[clamped].score.toFixed(2)} &nbsp; <a class="dim source" target="_blank" rel="noopener" href="${bookUrl(m.v[clamped])}">Goodreads ${m.raw![clamped].toFixed(2)}/5 · ${fmt(m.v[clamped].count)} ratings ↗</a>`
    ) : m.title + ' · No volume ' + (clamped + 1)).join('<br>')
    setDetailHtml(detailHtml)
  }, [dimensions.n, ms])

  const handlePointerMove = (e: React.PointerEvent) => {
    const { w, n } = dimensions
    if (!w) return
    const r = (e.target as HTMLElement).getBoundingClientRect()
    const idx = Math.round((e.clientX - r.left - 40) * (n - 1) / (w - 58))
    show(idx)
  }

  useEffect(() => {
    show(ms.length === 1 ? ms[0].best! - 1 : 0)
  }, [ms, show])

  return (
    <div id="graph" ref={containerRef} onPointerMove={handlePointerMove} onPointerDown={handlePointerMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setDetailHtml('')}>
      <div dangerouslySetInnerHTML={{ __html: svgContent }} />
      <div className="detail" dangerouslySetInnerHTML={{ __html: detailHtml }} />
    </div>
  )
}