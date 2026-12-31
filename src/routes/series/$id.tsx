import { createRoute, Link, useLoaderData, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { manga, bands, coverUrl, fmt, qty, trendIcon, coversIcon, Chart, TileGrid, PosterDownload } from '@/lib'
import { RootRoute } from '../__root'
import type { Manga } from '@/types'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/series/$id',
  loader: async ({ params }): Promise<Manga> => {
    const m = manga.find((m) => m.id == params.id)
    if (!m) throw useNavigate()({ to: '/home/manga' })
    return m
  },
  component: function SeriesComponent() {
    // @ts-expect-error - useLoaderData requires 'from' but infers correctly at runtime
    const m = useLoaderData({}) as Manga
    const [showGraph, setShowGraph] = useState(false)
    const [origin, setOrigin] = useState<{ label: string; url: string } | null>(null)

    useEffect(() => {
      const state = history.state?.origin
      if (state) setOrigin(state)
    }, [])

    const goBack = (e: React.MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      history.back()
    }

    const art = m.v.length < 5
      ? <img className="wide backdrop" src={coverUrl(m.v[0])} alt="" />
      : m.id === 79796
      ? <img className="wide" src="/hero.webp" alt="" />
      : (
        <>
          {[0.25, 0.5, 0, 0.75, 1].map((ratio, i) => (
            <img
              key={i}
              src={coverUrl(m.v[Math.round((m.v.length - 1) * ratio)])}
              alt=""
            />
          ))}
        </>
      )

    return (
      <>
        <div className="banner">
          <a className="return" href={origin?.url || `#home/${m.cat}`} onClick={goBack}>
            ← Back to {origin?.label || 'Popular'}
          </a>
          {art}
        </div>
        <div className="series">
          <aside>
            <img className="poster" src={coverUrl(m.v[0])} alt={m.title} />
            <Link to={`/covers/${m.id}`} className="white">
              {coversIcon} View volume covers
            </Link>
            <Link to={`/compare/${m.id}`}>Compare</Link>
            <PosterDownload manga={m} />
          </aside>
          <article>
            <div className="intro">
              <h1>{m.title}</h1>
              <p>{m.author} · {m.genre} · {qty(m)}</p>
              <div>
                <span className="star">★</span>
                <b>{m.avg.toFixed(2)}</b>
                <span className="dim"> / 10 · {m.source} · {fmt(m.count)} Goodreads ratings</span>
              </div>
            </div>
            <div className="controls">
              <a href={m.url} target="_blank" rel="noopener">
                <b className="good">g</b> Goodreads ↗
              </a>
              {m.ref && (
                <a href={m.ref[1]} target="_blank" rel="noopener">
                  <b className="provider">{m.cat === 'manga' ? 'MAL' : 'CBR'}</b>{' '}
                  {m.cat === 'manga' ? 'MyAnimeList' : 'Comic Book Roundup'} ↗
                </a>
              )}
              <button
                id="mode"
                hidden={m.v.length === 1}
                onClick={() => setShowGraph(!showGraph)}
              >
                {showGraph ? 'Show grid' : <>{trendIcon} Line graph</>}
              </button>
              <PosterDownload manga={m} />
              <a className="mobile" href={`/covers/${m.id}`}>View volume covers</a>
            </div>
            <div id="body">
              {showGraph ? (
                <div id="graph">
                  <Chart manga={m} />
                </div>
              ) : (
                <>
                  <div className="legend">
                    {bands.map(([min, c, t], i) => (
                      <span key={i} title={`${min.toFixed(1)}–${i ? (bands[i - 1][0] - 0.1).toFixed(1) : '10.0'}`}>
                        <i style={{ background: c }}></i>
                        {t}
                      </span>
                    ))}
                  </div>
                  <h2>Volumes <small>(avg {m.avg.toFixed(2)})</small></h2>
                  <TileGrid manga={m} />
                </>
              )}
            </div>
          </article>
        </div>
      </>
    )
  },
})