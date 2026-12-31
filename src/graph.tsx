import { useLayoutEffect, useRef, useState } from "react";
import { type Series, fmt, book } from "./catalog";
export const comparisonColors = ["#ff554e", "#65c5ff"];
const up = "#19ce93",
  down = "#ff505e";
export type Hint = (i: number, x: number, top: number, bottom: number) => void;
export function Chart({
  rows,
  show,
  leave,
}: {
  rows: Series[];
  show?: Hint;
  leave?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setWidth] = useState(830),
    [current, setCurrent] = useState(rows.length === 1 ? rows[0].best : 0);
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const single = rows.length === 1,
    n = Math.max(...rows.map((m) => m.v.length));
  let low =
      Math.floor(Math.min(...rows.flatMap((m) => m.v.map((v) => v[0]))) * 5) /
      5,
    high = Math.ceil(Math.max(...rows.map((m) => m.peak)) * 5) / 5;
  if (high === low) {
    low -= 0.2;
    high += 0.2;
  }
  const h = w < 540 ? 225 : 310,
    x = (i: number) => 40 + (i * (w - 58)) / Math.max(1, n - 1),
    y = (v: number) => 15 + ((high - v) * (h - 48)) / (high - low);
  const ticks = Math.max(1, Math.min(n - 1, Math.floor(w / 62))),
    avg = rows[0].avg,
    stop = (high - avg) / (high - low);
  function inspect(clientX: number, el: SVGSVGElement) {
    const r = el.getBoundingClientRect(),
      i = Math.max(
        0,
        Math.min(
          n - 1,
          Math.round(((clientX - r.left - 40) * (n - 1)) / Math.max(1, w - 58)),
        ),
      );
    setCurrent(i);
    if (single) {
      const top = r.top + y(rows[0].v[i][0]);
      show?.(i, r.left + x(i), top, top);
    }
  }
  return (
    <div id="graph" ref={ref}>
      {rows.map((m, k) => (
        <div className="ending" key={m.id}>
          <i
            style={{
              borderTopStyle: "solid",
              color: single ? "inherit" : comparisonColors[k],
            }}
          />
          {!single && m.title + " · "}Avg {m.avg.toFixed(2)} ·{" "}
          {m.v.length > 1
            ? "Last " + m.v.at(-1)![0].toFixed(2)
            : "Single volume"}
        </div>
      ))}
      {single && (
        <div className="dim guide">
          <span style={{ color: up }}>● Above average</span> &nbsp;{" "}
          <span style={{ color: down }}>● Below average</span>
        </div>
      )}
      <svg
        className="plot chart"
        tabIndex={0}
        role="slider"
        aria-label="Volume number"
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={current + 1}
        viewBox={"0 0 " + w + " " + h}
        fill="#b5b7c1"
        fontSize="11"
        onPointerMove={(e) => inspect(e.clientX, e.currentTarget)}
        onPointerDown={(e) => inspect(e.clientX, e.currentTarget)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") leave?.();
        }}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            setCurrent(
              Math.max(
                0,
                Math.min(n - 1, current + (e.key === "ArrowRight" ? 1 : -1)),
              ),
            );
          }
        }}
      >
        {Array.from({ length: 5 }, (_, j) => {
          const v = low + ((high - low) * j) / 4;
          return (
            <g key={j}>
              <path d={"M37 " + y(v) + "H" + (w - 10)} stroke="#33363e" />
              <text x="0" y={y(v) + 4}>
                {v.toFixed(2)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: n === 1 ? 1 : ticks + 1 }, (_, i) => {
          const j = Math.round((i * (n - 1)) / ticks);
          return (
            <text key={i} textAnchor="middle" x={x(j)} y={h - 7}>
              {j + 1}
            </text>
          );
        })}
        {single && (
          <defs>
            {["line", "shade"].map((id) => (
              <linearGradient
                key={id}
                id={id}
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1="15"
                y2={h - 33}
              >
                {[0, stop, stop, 1].map((offset, i) => (
                  <stop
                    key={i}
                    offset={offset}
                    stopColor={i < 2 ? up : down}
                    stopOpacity={
                      id === "line" ? 1 : i === 0 || i === 3 ? 0.4 : 0.07
                    }
                  />
                ))}
              </linearGradient>
            ))}
          </defs>
        )}
        {rows.map((m, k) => {
          const points = m.v.map(([v], i) => [x(i), y(v)].join(",")).join(" "),
            flat = m.v.every(([v]) => Math.abs(v - avg) < 1e-8);
          return (
            <g key={m.id}>
              {single && (
                <>
                  <polygon
                    points={
                      x(0) +
                      "," +
                      y(avg) +
                      " " +
                      points +
                      " " +
                      x(n - 1) +
                      "," +
                      y(avg)
                    }
                    fill="url(#shade)"
                  />
                  <path
                    d={"M37 " + y(avg) + "H" + (w - 10)}
                    stroke="#c1c6ce"
                    opacity=".8"
                    strokeDasharray="2 4"
                  />
                </>
              )}
              <polyline
                points={points}
                fill="none"
                stroke={
                  single
                    ? flat
                      ? "#c1c6ce"
                      : "url(#line)"
                    : comparisonColors[k]
                }
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {m.v.map(([v], i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(v)}
                  r={
                    single
                      ? i === n - 1
                        ? 3.5
                        : w / n > 16
                          ? 2
                          : 1
                      : w / n > 10
                        ? 3
                        : 1.6
                  }
                  fill={
                    single
                      ? Math.abs(v - avg) < 1e-8
                        ? "#c1c6ce"
                        : v > avg
                          ? up
                          : down
                      : comparisonColors[k]
                  }
                />
              ))}
            </g>
          );
        })}
        <path
          d={"M" + x(current) + " 10V" + (h - 30)}
          stroke="white"
          opacity=".65"
          strokeDasharray="4 4"
        />
      </svg>
      <div className="dim" style={{ textAlign: "center" }}>
        Volume
      </div>
      <div className="detail">
        {rows.map((m) => {
          const v = m.v[current];
          return (
            <div key={m.id}>
              {v ? (
                <>
                  <strong>
                    {m.title} · Vol. {current + 1}
                  </strong>{" "}
                  &nbsp; <b className="star">★</b> {v[0].toFixed(2)} &nbsp;{" "}
                  <a
                    className="dim source"
                    target="_blank"
                    rel="noopener"
                    href={book(v)}
                  >
                    Goodreads {m.raw[current].toFixed(2)}/5 · {fmt(v[1])}{" "}
                    ratings ↗
                  </a>
                </>
              ) : (
                m.title + " · No volume " + (current + 1)
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
