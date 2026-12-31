import { createRoute, useParams } from '@tanstack/react-router'
import { popular, ranked, categoryName, Card, Tabs } from '@/lib'
import { RootRoute } from './__root'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/home/$category?',
  component: () => {
    const params = useParams({ from: '/home/$category', select: (p) => p.category })
    const category = params || 'manga'
    const isRankings = false

    const rows = isRankings ? ranked.filter((m) => m.cat === category) : popular.filter((m) => m.cat === category)

    return (
      <>
        <div className="toprow">
          <h1>{isRankings ? 'Top Rated' : 'Popular'} {categoryName(category)}</h1>
          <Tabs page={isRankings ? 'rankings' : 'home'} category={category} />
        </div>
        <p>
          {isRankings
            ? `Ranked by series score out of 10. ${category === 'manga' ? 'Scores from MyAnimeList.' : 'Comic Book Roundup critic scores where available. Other titles use Goodreads ×2.'}`
            : 'Top 200 in this collection by total Goodreads ratings across all volumes.'}
        </p>
        <div className="grid">
          {rows.slice(0, 200).map((m, i) => (
            <Card key={m.id} manga={m} index={i} />
          ))}
        </div>
      </>
    )
  },
})