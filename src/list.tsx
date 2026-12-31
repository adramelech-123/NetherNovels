import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { titles, popular, ranked, qty, cover, type Series } from "./catalog";
function Grid({ rows, rank = true }: { rows: Series[]; rank?: boolean }) {
  const fromList = useLocation().href;
  return (
    <div className="grid">
      {rows.map((m, i) => (
        <Link
          key={m.id}
          to="/series/$id"
          params={{ id: String(m.id) }}
          state={{ fromList }}
          className="card"
          aria-label={m.title + ", " + qty(m)}
        >
          <img
            loading={i < 10 ? "eager" : "lazy"}
            src={cover(m.v[0])}
            alt={m.title}
          />
          {rank && <b>{i + 1}</b>}
          <span>
            {m.title}
            <small>
              {qty(m)} · ★ {m.avg.toFixed(2)} · {m.source}
            </small>
          </span>
        </Link>
      ))}
      {!rows.length && <p>No matching titles.</p>}
    </div>
  );
}
export function Listing({
  rank = false,
  category = "manga",
}: {
  rank?: boolean;
  category?: string;
}) {
  const graphic = category === "graphic";
  const rows = (rank ? ranked : popular).filter(
    (m) => m.cat === (graphic ? "graphic" : "manga"),
  );
  return (
    <>
      <div className="toprow">
        <h1>
          {rank ? "Top Rated" : "Popular"}{" "}
          {graphic ? "Graphic Novels" : "Manga"}
        </h1>
        <div className="tabs">
          {["manga", "graphic"].map((cat) => (
            <Link
              key={cat}
              className={cat === category ? "chosen" : ""}
              to={rank ? "/rankings/$category" : "/popular/$category"}
              params={{ category: cat }}
            >
              {cat === "graphic" ? "Graphic Novels" : "Manga"}
            </Link>
          ))}
        </div>
      </div>
      <p>
        {rank
          ? "Ranked by series score out of 10. " +
            (graphic
              ? "Comic Book Roundup critic scores where available. Other titles use Goodreads ×2."
              : "Scores from MyAnimeList.")
          : "Top 200 in this collection by total Goodreads ratings across all volumes."}
      </p>
      <Grid rows={rows} />
    </>
  );
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u3000-\u9fff]/g, "");
export type Filters = { q?: string; type?: string; genre?: string };
export function Browse({ filters }: { filters: Filters }) {
  const navigate = useNavigate();
  const rows = popular.filter(
    (m) =>
      (!filters.type || m.cat === filters.type) &&
      (!filters.genre || m.genre === filters.genre) &&
      norm(m.title + " " + m.author).includes(norm(filters.q || "")),
  );
  return (
    <>
      <div className="toprow">
        <h1>Browse</h1>
        <div className="filters">
          {(["type", "genre"] as const).map((key) => (
            <select
              key={key}
              id={key}
              aria-label={
                key === "type" ? "Filter by category" : "Filter by genre"
              }
              value={filters[key] || ""}
              onChange={(e) =>
                navigate({
                  to: "/browse",
                  search: { ...filters, [key]: e.target.value || undefined },
                  replace: true,
                })
              }
            >
              <option value="">
                {key === "type" ? "All titles" : "All genres"}
              </option>
              {key === "type" ? (
                <>
                  <option value="manga">Manga</option>
                  <option value="graphic">Graphic Novels</option>
                </>
              ) : (
                [...new Set(titles.map((m) => m.genre))]
                  .sort()
                  .map((g) => <option key={g}>{g}</option>)
              )}
            </select>
          ))}
        </div>
      </div>
      <p>
        {rows.length} title{rows.length === 1 ? "" : "s"}
      </p>
      <Grid rows={rows} rank={false} />
    </>
  );
}
