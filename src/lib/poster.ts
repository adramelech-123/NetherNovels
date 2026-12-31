import type { Manga } from '@/types'
import { bands, qty, fmt, coverUrl, band } from '@/lib'

export async function poster(rows: Manga[]): Promise<{ canvas: HTMLCanvasElement; name: string }> {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  await document.fonts.load('24px Graffiti').catch(() => {})

  const name = rows.map((m) => m.title).join(' vs ')
  const heights = rows.map((m) => Math.max(470, 116 + Math.ceil(m.v.length / 10) * 66))
  const width = 1000
  const height = heights.reduce((s, v) => s + v, 0)
  const scale = Math.min(2, Math.sqrt(14000000 / (width * height)), 8000 / height)

  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  ctx.scale(scale, scale)

  function box(x: number, y: number, w: number, h: number, r: number, c: string) {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }

  function write(s: string, x: number, y: number, size: number, color = '#fafafa', weight = 700, max = width, align: CanvasTextAlign = 'left') {
    ctx.fillStyle = color
    ctx.font = s === 'NetherNovels' ? `${size}px Graffiti, sans-serif` : `${weight} ${size}px Arial, sans-serif`
    ctx.textAlign = align
    ctx.fillText(s, x, y, max)
  }

  const grey = '#b4b4ba'
  box(0, 0, width, height, 0, '#101011')

  for (const [index, m] of rows.entries()) {
    const h = heights[index]
    box(8, 8, 984, h - 16, 12, '#171718')

    const img = new Image()
    img.src = coverUrl(m.v[0])
    await img.decode()

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(24, 24, 156, 234, 8)
    ctx.clip()
    ctx.drawImage(img, 24, 24, 156, 234)
    ctx.restore()

    write('★', 24, 288, 23, '#ffb11d')
    write(m.avg!.toFixed(2), 50, 288, 23)
    write(
      '(' + Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(m.count!) + ')',
      108,
      287,
      15,
      grey,
      500,
      74
    )

    ctx.font = '700 23px Arial, sans-serif'
    const lines = ['']
    for (const word of m.title.split(' ')) {
      const current = lines.at(-1)!
      if (current && ctx.measureText(current + ' ' + word).width > 160 && lines.length < 4) lines.push(word)
      else lines[lines.length - 1] = (current + ' ' + word).trim()
    }
    lines.forEach((line, i) => write(line, 24, 322 + i * 25, 23, 'white', 700, 162))
    write(m.author, 24, 326 + lines.length * 25, 14, grey, 500, 162)
    write('NetherNovels', 24, h - 28, 21, '#49eb92', 800, 160)

    let pos = 212
    bands.forEach(([, color, label]) => {
      box(pos, 28, 13, 13, 6.5, color)
      write(label, pos + 19, 40, 15)
      pos += ctx.measureText(label).width + 39
    })

    write(qty(m), 212, 79, 21)
    write('Avg ' + m.avg!.toFixed(2) + ' / 10   ·   ' + m.source, 972, 79, 17, grey, 500, 460, 'right')

    const count = Math.min(10, m.v.length)
    const cell = 766 / count
    const tileH = m.v.length <= 10 ? Math.min(190, cell * 0.82 + 20) : 60

    m.v.forEach((v: { score: number }, i: number) => {
      const x = 212 + (i % 10) * cell
      const y = 98 + Math.floor(i / 10) * (tileH + 6)
      const [min, c] = band(v.score)
      const ink = min >= 6 && min < 9 ? '#0c1110' : 'white'
      box(x, y, cell - 6, tileH, 7, c)
      ctx.globalAlpha = 0.76
      write('V' + (i + 1), x + 7, y + 17, 14, ink)
      ctx.globalAlpha = 1
      write(fmt(v.score), x + cell - 13, y + tileH - 6, Math.min(76, tileH * 0.51), ink, 800, cell - 17, 'right')
    })

    ctx.translate(0, h)
  }

  return { canvas, name }
}