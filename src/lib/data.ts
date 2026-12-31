import mangaData from '@/data/manga.json'
import sourcesData from '@/data/sources.json'
import type { RawManga, SourceEntry, Manga, Volume } from '@/types'
import { bands, tenth, band } from '@/lib/utils'

const rawManga = mangaData as RawManga[]
const sources = sourcesData as SourceEntry

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

function convert(raw: number[], avg: number): number[] {
  const center = mean(raw)
  const scores = raw.map((v) => avg + 2 * (v - center))
  if (avg === 10) return raw.map(() => 10)
  if (scores.some((v) => v > 10)) {
    let lo = 0
    let hi = 10
    for (let i = 0; i < 50; i++) {
      const shift = (lo + hi) / 2
      if (mean(scores.map((v) => Math.min(10, v + shift))) < avg) lo = shift
      else hi = shift
    }
    return scores.map((v) => Math.min(10, v + lo))
  }
  return scores
}

const manga: Manga[] = rawManga.map((m) => {
  const rawScores = m.v.map((v) => v[0])
  const ref = sources[m.id]
  const source = m.cat === 'manga' ? 'MAL' : ref ? 'CBR critics' : 'Goodreads ×2'
  const avg = (ref?.[0] as number) ?? 2 * mean(rawScores)
  const scores = convert(rawScores, avg)
  const processedVolumes: Volume[] = m.v.map((v, i) => ({
    score: scores[i],
    count: v[1],
    id: v[2],
    year: v[3],
    pages: String(v[4]),
    subtitle: v[5],
  }))
  const peak = Math.max(...scores)
  const best = scores.indexOf(peak) + 1
  const count = processedVolumes.reduce((s, v) => s + v.count, 0)
  return {
    ...m,
    v: processedVolumes,
    raw: rawScores,
    ref: ref as [number, string] | undefined,
    source,
    avg,
    peak,
    best,
    count,
  }
})

export const ranked = [...manga].sort((a, b) => b.avg - a.avg)
export const popular = [...manga].sort((a, b) => b.count - a.count)
export const featured = manga.find((m) => m.id === 79796)!
export const byBook = new Map(manga.flatMap((m) => m.v.map((v) => [v.id, v])))
export { manga, bands, tenth, band }