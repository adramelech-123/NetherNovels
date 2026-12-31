import { Link } from '@tanstack/react-router'
import type { Manga } from '@/types'
import { coverUrl } from '@/lib'

interface CardProps {
  manga: Manga
  index: number
  showRank?: boolean
}

export function Card({ manga, index, showRank = true }: CardProps) {
  const firstVolume = manga.v[0]
  const qty = manga.v.length === 1 ? '1 volume' : `${manga.v.length} volumes`

  return (
    <Link
      to={`/series/${manga.id}`}
      className="card"
      aria-label={`${manga.title}, ${qty}`}
    >
      <img
        loading={index < 10 ? 'eager' : 'lazy'}
        src={coverUrl(firstVolume)}
        alt={manga.title}
      />
      {showRank && <b>{index + 1}</b>}
      <span>
        {manga.title}
        <small>
          {qty} · ★ {manga.avg.toFixed(2)} · {manga.source}
        </small>
      </span>
    </Link>
  )
}