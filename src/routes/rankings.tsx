import { createRoute, useParams } from '@tanstack/react-router'
import { ranked, categoryName, Card, Tabs } from '@/lib'
import { RootRoute } from './__root'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/rankings/$category?',
  component: () => {
    const params = useParams({ from: '/rankings/$category', select: (p) => p.category })
    const category = params || 'manga'

    const rows = ranked.filter((m) => m.cat === category)

    return (
      <>
        <div className="toprow">
          <h1>Top Rated {categoryName(category)}</h1>
          <Tabs page="rankings" category={category} />
        </div>
        <p>
          Ranked by series score out of 10. {category === 'manga' ? 'Scores from MyAnimeList.' : 'Comic Book Roundup critic scores where available. Other titles use Goodreads ×2.'}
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