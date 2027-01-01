import type { CSSProperties } from "react";
import { degree, roles } from "../cv";
import { sectionOf } from "../sections";
import { onPage } from "../words";

/* The years on the CV as one chart, on Experience and Education: the degree and the three roles, to
   scale. It grows by a year every January, and the current role runs up to today. */

const rows = [
  { name: degree.degree, start: degree.start, end: degree.end as number | null, years: degree.years, kind: "study", color: sectionOf("education").color },
  ...[...roles].reverse().map((r) => ({ name: r.title, start: r.start, end: r.end, years: r.years, kind: "work", color: sectionOf("experience").color })),
];

/** `mark`: the rows this section is about. */
export function YearsChart({ mark }: { mark: "study" | "work" }) {
  const now = new Date(), thisYear = now.getFullYear();
  const today = thisYear + (now.getMonth() + (now.getDate() - 1) / 31) / 12;
  const first = Math.min(...rows.map((r) => r.start)), last = thisYear + 1, n = last - first;
  const at = (year: number) => `${(((year - first) / n) * 100).toFixed(2)}%`;
  return (
    <figure className="kb-years" data-crowd={n > 9 ? "many" : n > 7 ? "more" : undefined} style={{ "--n": n } as CSSProperties}>
      <div role="img" aria-label={`${rows.map((r) => `${r.name}, ${r.years}`).join(". ")}.`}>
        {rows.map((r) => {
          const end = r.end ?? today, w = (end - r.start) / n;
          // the label sits in the bar when the bar is long, after one that ends early, and before one that ends late
          const where = w >= 0.4 ? "in" : (end - first) / n <= 0.62 ? "early" : w >= 0.25 ? "late fits" : "late";
          return (
            <div key={r.name} className="kb-yr" data-mark={r.kind === mark ? "" : undefined} style={{ "--c": r.color, "--s": at(r.start), "--e": at(end) } as CSSProperties}>
              <span className="kb-yr-name">{r.name}</span>
              <span className="kb-yr-track">
                <i className="kb-yr-bar" data-open={r.end === null ? "" : undefined} />
                <b className={`kb-yr-when ${where}`}>{r.years}</b>
              </span>
            </div>
          );
        })}
        <div className="kb-yr kb-yr-axis">
          <span className="kb-yr-name" />
          <span className="kb-yr-ticks">
            {/* counted back from this year, every other label can step aside where there is no room for them all */}
            {Array.from({ length: n }, (_, i) => first + i).map((y) => (
              <span key={y} className={y === thisYear ? "now" : (thisYear - y) % 2 ? "alt" : undefined} style={{ left: at(y) }}>{y}</span>
            ))}
          </span>
        </div>
      </div>
      <figcaption>{onPage.chart(now.toLocaleDateString("en-GB", { month: "long", year: "numeric" }))}</figcaption>
    </figure>
  );
}
