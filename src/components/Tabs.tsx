import { Link } from '@tanstack/react-router'

interface TabsProps {
  page: 'home' | 'rankings'
  category: string
}

export function Tabs({ page, category }: TabsProps) {
  return (
    <div className="tabs">
      {['manga', 'graphic'].map((c) => (
        <Link
          key={c}
          to={`/${page}/${c}`}
          className={category === c ? 'chosen' : ''}
          aria-current={category === c ? 'page' : undefined}
        >
          {c === 'graphic' ? 'Graphic Novels' : 'Manga'}
        </Link>
      ))}
    </div>
  )
}