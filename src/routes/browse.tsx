import { createRoute, useSearch, useNavigate } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from 'react'
import { popular, Card, FilterSelect } from '@/lib'
import { RootRoute } from './__root'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/browse',
  validateSearch: (search) => ({
    query: search.query as string | undefined,
    type: search.type as string | undefined,
    genre: search.genre as string | undefined,
  }),
  component: () => {
    const search = useSearch({ strict: false })
    const navigate = useNavigate()
    const [savedState, setSavedState] = useState<{ query: string; type: string; genre: string } | null>(null)

    const genres = useMemo(() => [...new Set(popular.map((m) => m.genre))].sort(), [])

    const results = useMemo(() => {
      const norm = (x: string) =>
        x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u3000-\u9fff]/g, '')
      const q = norm(search.query || '')
      return popular.filter(
        (m) =>
          (!search.type || m.cat === search.type) &&
          (!search.genre || m.genre === search.genre) &&
          norm(m.title + ' ' + m.author).includes(q)
      )
    }, [search.query, search.type, search.genre])

    useEffect(() => {
      if (history.state?.listing) {
        setSavedState(history.state.listing)
      }
    }, [])

    useEffect(() => {
      if (savedState) {
        navigate({ to: '/browse', search: { query: savedState.query, type: savedState.type, genre: savedState.genre } })
        setSavedState(null)
      }
    }, [savedState, navigate])

    const handleFilterChange = (key: 'type' | 'genre', value: string) => {
      navigate({
        to: '/browse',
        search: { query: search.query, type: key === 'type' ? value || undefined : search.type, genre: key === 'genre' ? value || undefined : search.genre },
      })
    }

    return (
      <>
        <div className="toprow">
          <h1>Browse</h1>
          <div className="filters">
            <FilterSelect
              id="type"
              label="Filter by category"
              value={search.type || ''}
              onChange={(v) => handleFilterChange('type', v)}
              options={[
                { value: '', label: 'All titles' },
                { value: 'manga', label: 'Manga' },
                { value: 'graphic', label: 'Graphic Novels' },
              ]}
            />
            <FilterSelect
              id="genre"
              label="Filter by genre"
              value={search.genre || ''}
              onChange={(v) => handleFilterChange('genre', v)}
              options={[{ value: '', label: 'All genres' }, ...genres.map((g) => ({ value: g, label: g }))]}
            />
          </div>
        </div>
        <p id="total">{results.length} title{results.length !== 1 ? 's' : ''}</p>
        <div className="grid">
          {results.length > 0 ? (
            results.map((m, i) => <Card key={m.id} manga={m} index={i} showRank={false} />)
          ) : (
            <p>No matching titles.</p>
          )}
        </div>
      </>
    )
  },
})