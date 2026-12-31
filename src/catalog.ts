import data from "./data.json";
import refs from "./scores.json";
export type Volume = [
  number,
  number,
  string,
  string,
  number | null,
  string,
  string?,
];
type Entry = {
  id: number | string;
  title: string;
  genre: string;
  author: string;
  url: string;
  cat: "manga" | "graphic";
  v: Volume[];
};
const sources = new Map(
  Object.entries(refs).map(([id, [score, url]]) => [
    id,
    [Number(score), String(url)] as const,
  ]),
);
const mean = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length;
function convert(raw: number[], avg: number) {
  const center = mean(raw);
  const scores = raw.map((v) => avg + 2 * (v - center));
  // Redistribute any overflow evenly among volumes still below the ceiling.
  if (avg === 10) return raw.map(() => 10);
  if (scores.some((v) => v > 10)) {
    let lo = 0,
      hi = 10;
    for (let i = 0; i < 50; i++) {
      const shift = (lo + hi) / 2;
      if (mean(scores.map((v) => Math.min(10, v + shift))) < avg) lo = shift;
      else hi = shift;
    }
    return scores.map((v) => Math.min(10, v + lo));
  }
  return scores;
}
export const titles = (data as Entry[]).map((m) => {
  const raw = m.v.map((v) => v[0]),
    ref = sources.get(String(m.id)),
    avg = ref?.[0] ?? 2 * mean(raw);
  const scores = convert(raw, avg),
    peak = Math.max(...scores);
  const v = m.v.map((row, i): Volume => {
    const copy: Volume = [...row];
    copy[0] = scores[i];
    return copy;
  });
  return {
    ...m,
    v,
    avg,
    peak,
    raw,
    ref,
    best: scores.indexOf(peak),
    count: v.reduce((s, row) => s + row[1], 0),
    source: m.cat === "manga" ? "MAL" : ref ? "CBR critics" : "Goodreads ×2",
  };
});
export type Series = (typeof titles)[number];
export const ranked = titles.slice().sort((a, b) => b.avg - a.avg);
export const popular = titles.slice().sort((a, b) => b.count - a.count);
export const fmt = (n: number) => n.toLocaleString("en-US"),
  tenth = (v: number) => (Math.round(v * 10 + 1e-8) / 10).toFixed(1);
export const cover = (v: Volume) =>
  "/covers/" + v[2].slice(-2) + "/" + v[2] + ".webp";
export const book = (v: Volume) =>
  "https://www.goodreads.com/book/show/" + v[2];
export const qty = (m: Series) =>
  m.v.length === 1 ? "1 volume" : m.v.length + " volumes";
export const bands = [
  [9.6, "#1ea2ed", "Masterpiece"],
  [9, "#19683f", "Awesome"],
  [8, "#25b66a", "Great"],
  [7, "#f3d341", "Good"],
  [6, "#f39c10", "Average"],
  [4, "#e74c3c", "Bad"],
  [0, "#653976", "Garbage"],
] as const;
export const band = (v: number) => bands.find(([min]) => +tenth(v) >= min)!;
