export const fmt = (n: number) => n.toLocaleString('en-US')

export const remoteCover = (v: { id: string; year: string }) =>
  `https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/${v.year}`

export const coverUrl = (v: { id: string; year: string }) =>
  v.year
    ? remoteCover(v).replace(/\._S[^.]*_\./, '.')
    : `/covers/${v.id}.webp`

export const bookUrl = (v: { id: string }) => `https://www.goodreads.com/book/show/${v.id}`

export const categoryName = (c: string) => (c === 'graphic' ? 'Graphic Novels' : 'Manga')

export const qty = (m: { v: any[] }) =>
  m.v.length === 1 ? '1 volume' : `${m.v.length} volumes`

export const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`

export const trendIcon = icon('M2 18 9 11 13 15 22 5M15 5H22V12')
export const barsIcon = icon('M4 20V12M10 20V4M16 20V9M22 20V2')
export const downloadIcon = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')
export const coversIcon = icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')

export const tenth = (v: number) => (Math.round(v * 100 / 10 + 1e-8) / 10).toFixed(1)

export const bands: [number, string, string][] = [
  [9.6, '#1ea2ed', 'Masterpiece'],
  [9, '#19683f', 'Awesome'],
  [8, '#25b66a', 'Great'],
  [7, '#f3d341', 'Good'],
  [6, '#f39c10', 'Average'],
  [4, '#e74c3c', 'Bad'],
  [0, '#653976', 'Garbage'],
]

export const band = (v: number) => bands.find(([min]) => +tenth(v) >= min)!