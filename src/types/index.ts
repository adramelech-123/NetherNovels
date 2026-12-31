export type VolumeTuple = [
  number,    // score (Goodreads)
  number,    // count (ratings count)
  string,    // id (Goodreads book id)
  string,    // year
  string | number,    // pages
  string     // subtitle
]

export interface Volume {
  score: number
  count: number
  id: string
  year: string
  pages: string
  subtitle: string
}

export interface BaseManga {
  id: string | number
  title: string
  genre: string
  author: string
  url: string
  cat: 'manga' | 'graphic'
}

export interface RawManga extends BaseManga {
  v: VolumeTuple[]
}

// Main exported type - use this everywhere
export type Manga = BaseManga & {
  v: Volume[]
  raw: number[]
  ref?: [number, string]
  source: string
  avg: number
  peak: number
  best: number
  count: number
}

export interface SourceEntry {
  [id: string]: [number, string] | (string | number)[]
}