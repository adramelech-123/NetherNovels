import { Link, useLocation } from '@tanstack/react-router'
import { useMemo } from 'react'

export function Navigation() {
  const location = useLocation()
  const pathname = useMemo(() => location.pathname, [location.pathname])

  const getActiveCategory = () => {
    // Check for category in the pathname
    if (pathname.startsWith('/home/')) return pathname.split('/')[2] || 'manga'
    if (pathname.startsWith('/rankings/')) return pathname.split('/')[2] || 'manga'
    if (pathname.startsWith('/covers/')) {
      // Would need to look up the manga to get category
      return 'manga'
    }
    if (pathname.startsWith('/compare/')) {
      // Could be manga or graphic - default to manga
      return 'manga'
    }
    return 'manga'
  }

  const category = getActiveCategory()

  return (
    <nav>
      <Link
        to={`/home/${category}`}
        className={pathname === `/home/${category}` ? 'active' : ''}
      >
        Popular
      </Link>
      <Link
        to={`/browse`}
        className={pathname === '/browse' ? 'active' : ''}
      >
        Browse
      </Link>
      <Link
        to={`/rankings/${category}`}
        className={pathname === `/rankings/${category}` ? 'active' : ''}
      >
        Rankings
      </Link>
      <Link
        to={`/compare/${category === 'graphic' ? 'graphic' : 'manga'}`}
        className={pathname.startsWith('/compare/') ? 'active' : ''}
      >
        Compare
      </Link>
    </nav>
  )
}