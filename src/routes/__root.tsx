import { Outlet, Link, createRootRoute } from '@tanstack/react-router'
import { Search } from '@/components/Search'
import { Navigation } from '@/components/Navigation'

export const RootRoute = createRootRoute({
  component: () => (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>NetherNovels • Volume ratings</title>
        <link rel="preconnect" href="https://i.gr-assets.com" />
      </head>
      <body>
        <header>
          <div className="wrap bar">
            <Link to="/" className="brand">NetherNovels</Link>
            <Navigation />
            <Search />
          </div>
        </header>
        <main className="wrap">
          <Outlet />
        </main>
        <footer className="wrap">
          Manga scores use MyAnimeList. Graphic novels use Comic Book Roundup critics when matched, otherwise twice the Goodreads average. Each volume adds twice its difference from the series mean on Goodreads to the series score. Scores above 10 are capped and the excess is shared across lower scores to preserve the average. Covers and rating counts come from Goodreads.
        </footer>
      </body>
    </html>
  ),
})

export const Route = RootRoute