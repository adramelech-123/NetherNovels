import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useRouter, notFound } from "@tanstack/react-router";
import {
  titles,
  cover,
  fmt,
  qty,
  book,
  band,
  bands,
  tenth,
  type Series,
} from "./catalog";
import { Chart, comparisonColors, type Hint } from "./graph";
import { savePNG } from "./poster";
function find(id: string) {
  const m = titles.find((t) => String(t.id) === id);
  if (!m) throw notFound();
  return m;
}
function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
function Download({ m }: { m: Series }) {
  return (
    <button className="download" onClick={() => savePNG(m)}>
      <Icon d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
      Download
    </button>
  );
}
function useTip(m: Series) {
  const [point, set] = useState<{
    i: number;
    x: number;
    top: number;
    bottom: number;
  }>();
  const ref = useRef<HTMLAnchorElement>(null),
    timer = useRef<number>(0);
  function hold() {
    window.clearTimeout(timer.current);
  }
  function hide() {
    hold();
    set(undefined);
  }
  const show: Hint = (i, x, top, bottom) => {
    hold();
    set({ i, x, top, bottom });
  };
  function leave() {
    hold();
    timer.current = window.setTimeout(hide, 180);
  }
  function open(btn: HTMLButtonElement, i: number) {
    const r = btn.getBoundingClientRect();
    show(i, r.left + r.width / 2, r.top, r.bottom);
  }
  useLayoutEffect(() => {
    if (!point || !ref.current) return;
    const el = ref.current,
      h = el.offsetHeight,
      w = el.offsetWidth,
      up = point.top > h + 10;
    el.style.left =
      Math.max(
        8,
        Math.min(document.documentElement.clientWidth - w - 8, point.x - w / 2),
      ) + "px";
    el.style.top =
      Math.max(
        6,
        Math.min(
          innerHeight - h - 6,
          up ? point.top - h - 6 : point.bottom + 6,
        ),
      ) + "px";
    el.classList.toggle("below", !up);
  }, [point]);
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!(e.target as Element).closest(".tip,[data-vol],.chart")) hide();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", hide);
    window.addEventListener("scroll", hide);
    document.addEventListener("keydown", escape);
    return () => {
      hold();
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", hide);
      window.removeEventListener("scroll", hide);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const events = (
    i: number,
  ): React.ButtonHTMLAttributes<HTMLButtonElement> => ({
    "aria-expanded": point?.i === i,
    onClick: (e) => open(e.currentTarget, i),
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") open(e.currentTarget, i);
    },
    onPointerLeave: (e) => {
      if (e.pointerType === "mouse") leave();
    },
    onFocus: (e) => {
      if (e.currentTarget.matches(":focus-visible")) open(e.currentTarget, i);
    },
    onBlur: (e) => {
      if (e.relatedTarget !== ref.current) leave();
    },
    onKeyDown: (e) => {
      if (e.key === "Tab" && !e.shiftKey && point?.i === i) {
        e.preventDefault();
        ref.current?.focus();
      }
    },
  });
  const i = point?.i ?? 0,
    v = m.v[i];
  const tip = point && (
    <a
      ref={ref}
      href={book(v)}
      className="tip"
      target="_blank"
      rel="noopener"
      onPointerEnter={hold}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") leave();
      }}
      onFocus={hold}
      onBlur={hide}
    >
      <img src={cover(v)} alt="" />
      <div>
        <strong>{v[5] || "Volume " + (i + 1)}</strong>
        <div className="sub">
          {m.title} · Vol. {i + 1}
        </div>
        <div>
          <b className="star">★</b> <b>{v[0].toFixed(2)}/10</b>
        </div>
        <div className="sub">
          Goodreads {m.raw[i].toFixed(2)}/5 · {fmt(v[1])} ratings
        </div>
        <div className="sub">
          {[v[3], v[4] ? v[4] + " pages" : ""].filter(Boolean).join(" · ")}
        </div>
        <span>View on Goodreads ↗</span>
      </div>
    </a>
  );
  return { tip, events, show, leave, hide };
}
export function Covers({ id }: { id: string }) {
  const m = find(id),
    { tip, events } = useTip(m),
    router = useRouter(),
    loc = useLocation();
  return (
    <>
      <Link
        className="back"
        to="/series/$id"
        params={{ id }}
        onClick={(e) => {
          if (
            loc.state.viaSeries &&
            router.history.canGoBack() &&
            !e.ctrlKey &&
            !e.metaKey
          ) {
            e.preventDefault();
            router.history.back();
          }
        }}
      >
        ← {m.title}
      </Link>
      <div className="toprow">
        <h1>Volume Covers</h1>
        <Download m={m} />
      </div>
      <div className="grid gallery">
        {m.v.map((v, i) => (
          <button
            key={i}
            className="volume"
            data-vol={i}
            {...events(i)}
            aria-label={m.title + " Volume " + (i + 1)}
          >
            <img
              width={420}
              height={630}
              loading="lazy"
              src={cover(v)}
              alt={m.title + " Vol. " + (i + 1)}
            />
            <span>Vol. {i + 1}</span>
          </button>
        ))}
      </div>
      {tip}
    </>
  );
}
export function SeriesPage({ id }: { id: string }) {
  const m = find(id),
    { tip, events, show, leave, hide } = useTip(m),
    router = useRouter(),
    loc = useLocation();
  const [graph, toggle] = useState(false);
  const origin = loc.state.fromList,
    label = origin?.startsWith("/browse")
      ? "Browse"
      : origin?.startsWith("/rankings")
        ? "Rankings"
        : "Popular";
  const gallery = {
    to: "/covers/$id",
    params: { id },
    state: { viaSeries: true },
  } as const;
  return (
    <>
      <div className="banner">
        <a
          className="return"
          href={origin || "/popular/" + m.cat}
          onClick={(e) => {
            if (
              origin &&
              router.history.canGoBack() &&
              !e.ctrlKey &&
              !e.metaKey
            ) {
              e.preventDefault();
              router.history.back();
            }
          }}
        >
          ← Back to {label}
        </a>
        {m.v.length < 5 ? (
          <img className="wide backdrop" src={cover(m.v[0])} alt="" />
        ) : (
          [0.25, 0.5, 0, 0.75, 1].map((f) => (
            <img
              key={f}
              src={cover(m.v[Math.round((m.v.length - 1) * f)])}
              alt=""
            />
          ))
        )}
      </div>
      <div className="series">
        <aside>
          <img className="poster" src={cover(m.v[0])} alt={m.title} />
          <Link className="white" {...gallery}>
            <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
            View volume covers
          </Link>
          <Link to="/compare/$id" params={{ id }}>
            Compare
          </Link>
          <Download m={m} />
        </aside>
        <article>
          <div className="intro">
            <h1>{m.title}</h1>
            <p>
              {m.author} · {m.genre} · {qty(m)}
            </p>
            <div>
              <b className="star">★</b> <b>{m.avg.toFixed(2)}</b>
              <span className="dim">
                {" "}
                / 10 · {m.source} · {fmt(m.count)} Goodreads ratings
              </span>
            </div>
          </div>
          <div className="controls">
            <a href={m.url} target="_blank" rel="noopener">
              <b className="good">g</b> Goodreads ↗
            </a>
            {m.ref && (
              <a href={m.ref[1]} target="_blank" rel="noopener">
                <b className="provider">{m.cat === "manga" ? "MAL" : "CBR"}</b>{" "}
                {m.cat === "manga" ? "MyAnimeList" : "Comic Book Roundup"} ↗
              </a>
            )}
            {m.v.length > 1 && (
              <button
                id="mode"
                onClick={() => {
                  hide();
                  toggle(!graph);
                }}
              >
                {graph ? (
                  "Show grid"
                ) : (
                  <>
                    <Icon d="M2 18 9 11 13 15 22 5M15 5H22V12" /> Line graph
                  </>
                )}
              </button>
            )}
            <Download m={m} />
            <Link className="mobile" {...gallery}>
              View volume covers
            </Link>
          </div>
          <div id="body">
            {graph ? (
              <Chart rows={[m]} show={show} leave={leave} />
            ) : (
              <>
                <div className="legend">
                  {bands.map(([min, c, t], i) => (
                    <span
                      key={t}
                      title={
                        min.toFixed(1) +
                        "–" +
                        (i ? (bands[i - 1][0] - 0.1).toFixed(1) : "10.0")
                      }
                    >
                      <i style={{ background: c }} />
                      {t}
                    </span>
                  ))}
                </div>
                <h2>
                  Volumes <small>(avg {m.avg.toFixed(2)})</small>
                </h2>
                <div className="tiles">
                  {m.v.map(([v], i) => {
                    const [min, c, t] = band(v);
                    return (
                      <button
                        key={i}
                        className="tile"
                        data-vol={i}
                        {...events(i)}
                        aria-label={
                          "Volume " + (i + 1) + ", " + v.toFixed(2) + ", " + t
                        }
                        style={{
                          background: c,
                          color: min >= 6 && min < 9 ? "#0c1110" : "white",
                        }}
                      >
                        <small>V{i + 1}</small>
                        {tenth(v)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </article>
      </div>
      {tip}
    </>
  );
}
const options = titles.slice().sort((a, b) => a.title.localeCompare(b.title));
export function Compare({ id }: { id?: string }) {
  const first = id ? find(id) : titles[0];
  const [rows, set] = useState([
    first,
    titles.find((m) => m.cat === first.cat && m !== first)!,
  ]);
  return (
    <>
      <div className="toprow">
        <h1>Compare titles</h1>
      </div>
      <p className="dim">Volume ratings on a shared 10-point scale</p>
      <div className="choices">
        {rows.map((m, k) => (
          <select
            key={k}
            aria-label={"Series " + (k + 1)}
            style={{ border: "1px solid " + comparisonColors[k] }}
            value={m.id}
            onChange={(e) =>
              set(rows.map((s, i) => (i === k ? find(e.target.value) : s)))
            }
          >
            {options.map((s) => (
              <option value={s.id} key={s.id} disabled={rows[1 - k] === s}>
                {s.title} · {s.avg.toFixed(2)}
              </option>
            ))}
          </select>
        ))}
      </div>
      <section className="panel">
        <Chart key={rows.map((m) => m.id).join("-")} rows={rows} />
      </section>
    </>
  );
}
