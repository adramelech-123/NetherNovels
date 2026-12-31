import { createRoute, useLoaderData } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { manga, comparisonColors, Chart, PosterDownload } from '@/lib'
import { RootRoute } from '../__root'
import type { Manga } from '@/types'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/compare/$id?',
  loader: async ({ params }: { params: { id?: string } }): Promise<{ first: Manga }> => {
    const id = params.id
    const first = id ? manga.find((m) => m.id == id)! : manga.find((m) => m.cat === 'manga')!
    return { first }
  },
  component: function CompareComponent() {
    // @ts-expect-error - useLoaderData requires 'from' but infers correctly at runtime
    const { first } = useLoaderData({}) as { first: Manga }
    const options = useMemo(() => [...manga].sort((a, b) => a.title.localeCompare(b.title)), [])
    const [pair, setPair] = useState<[Manga, Manga]>([
      first,
      manga.find((m) => m.cat === 'manga' && m !== first)!,
    ])

    const handleChange = (index: 0 | 1) => (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newPair = [...pair]
      newPair[index] = options[+e.target.value]
      setPair(newPair as [Manga, Manga])
    }

    return (
      <>
        <div className="toprow">
          <h1>Compare titles</h1>
        </div>
        <p className="dim">Volume ratings on a shared 10-point scale</p>
        <div className="choices">
          {pair.map((m, k) => (
            <select
              key={k}
              aria-label={`Series ${k + 1}`}
              style={{ border: `1px solid ${comparisonColors[k]}` }}
              defaultValue={options.indexOf(m).toString()}
              onChange={handleChange(k as 0 | 1)}
            >
              {options.map((s, i) => (
                <option
                  key={s.id}
                  value={i.toString()}
                  disabled={pair[1 - k] === s}
                >
                  {s.title} · {s.avg.toFixed(2)}
                </option>
              ))}
            </select>
          ))}
        </div>
        <section className="panel">
          <Chart manga={pair} compare />
        </section>
        <PosterDownload manga={pair} />
      </>
    )
  },
})