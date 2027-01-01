import {
  createRootRoute,
  HeadContent,
  Scripts,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { titles } from "../catalog";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NetherNovels • Volume ratings" },
    ],
    links: [{ rel: "stylesheet", href: "/style.css" }],
    scripts: [
      {
        type: "module",
        src: "https://static.cloudflareinsights.com/beacon.min.js",
        "data-cf-beacon": '{"token": "1e21ad9e7ebf40d58ccc639fb5de7a6d"}',
      },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  ),
  component: Layout,
  notFoundComponent: () => (
    <div className="wrap">
      <h1>Page not found</h1>
      <Link to="/">Back to Popular</Link>
    </div>
  ),
});
function Layout() {
  const loc = useLocation(),
    navigate = useNavigate(),
    input = useRef<HTMLInputElement>(null);
  const [, page, id] = loc.pathname.split("/");
  const title = titles.find((m) => String(m.id) === id);
  const category = title?.cat ?? (id === "graphic" ? "graphic" : "manga");
  const query = new URLSearchParams(loc.searchStr).get("q") ?? "";
  useEffect(() => {
    if (!loc.hash) return;
    const [route, value] = loc.hash.split("/");
    const cat = value === "graphic" ? "graphic" : "manga";
    const path = /^b?[0-9]+$/.test(route)
      ? "/series/" + route
      : route === "home"
        ? "/popular/" + cat
        : route === "rankings"
          ? "/rankings/" + cat
          : route === "browse"
            ? "/browse"
            : route === "compare"
              ? "/compare" + (value ? "/" + value : "")
              : route === "covers"
                ? "/covers/" + value
                : null;
    if (path) navigate({ href: path, replace: true });
  }, [loc.hash]);
  useEffect(() => {
    document.title =
      (title?.title ||
        page.charAt(0).toUpperCase() + page.slice(1) ||
        "Popular") + " · NetherNovels";
    if (input.current) input.current.value = query;
  }, [loc.pathname, query]);
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement !== input.current &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", focus);
    return () => document.removeEventListener("keydown", focus);
  }, []);
  return (
    <>
      <header>
        <div className="wrap bar">
          <Link to="/" className="brand">
            NetherNovels
          </Link>
          <nav>
            <Link
              to="/popular/$category"
              params={{ category }}
              className={!page || page === "popular" ? "active" : ""}
            >
              Popular
            </Link>
            <Link to="/browse">Browse</Link>
            <Link to="/rankings/$category" params={{ category }}>
              Rankings
            </Link>
            <Link to="/compare">Compare</Link>
          </nav>
          <label>
            <svg viewBox="0 0 24 24">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              ref={input}
              type="search"
              defaultValue={query}
              placeholder="Search titles or authors..."
              aria-label="Search titles or authors"
              onChange={(e) =>
                navigate({
                  to: "/browse",
                  search: {
                    ...(page === "browse" ? loc.search : {}),
                    q: e.target.value || undefined,
                  },
                  replace: page === "browse",
                })
              }
            />
          </label>
        </div>
      </header>
      <main className="wrap">
        <Outlet />
      </main>
      <footer className="wrap">
        Manga scores use MyAnimeList. Graphic novels use Comic Book Roundup
        critics when matched, otherwise twice the Goodreads average. Each volume
        adds twice its difference from the series mean on Goodreads to the
        series score. Scores above 10 are capped and the excess is shared across
        lower scores to preserve the average. Covers and rating counts come from
        Goodreads.
      </footer>
    </>
  );
}
