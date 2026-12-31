import { useSearch, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

export function Search() {
  const search = useSearch({ from: '/browse', select: (s) => s.query })
  const location = useLocation()
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchRef.current) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (!location.pathname.startsWith('/browse')) {
      navigate({ to: '/browse', search: { query: value } as any })
    } else {
      navigate({ search: { query: value, type: search.type, genre: search.genre } as any })
    }
  }

  return (
    <label>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </svg>
      <input
        ref={searchRef}
        type="search"
        placeholder="Search titles or authors..."
        aria-label="Search titles or authors"
        defaultValue={search}
        onChange={handleInput}
      />
    </label>
  )
}