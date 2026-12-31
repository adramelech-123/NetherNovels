import { createRoute, useLoaderData } from '@tanstack/react-router'
import { manga, PosterDownload, VolumeCovers } from '@/lib'
import { RootRoute } from '../__root'
import type { Manga } from '@/types'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/covers/$id',
  loader: async ({ params }): Promise<Manga> => {
    const m = manga.find((m) => m.id == params.id) || manga.find((m) => m.id === 79796)!
    return m
  },
  component: function CoversComponent() {
    // @ts-expect-error - useLoaderData requires 'from' but infers correctly at runtime
    const m = useLoaderData({}) as Manga

    return (
      <>
        <a className="back" href={`/series/${m.id}`}>← {m.title}</a>
        <div className="toprow">
          <h1>Volume Covers</h1>
          <PosterDownload manga={m} />
        </div>
        <VolumeCovers manga={m} />
      </>
    )
  },
})