import { useRef, type KeyboardEvent } from "react";
import type { Comparison } from "../content";
import { useSideDrag } from "./shared";

/** Two pictures of the same thing, one over the other, and a handle to slide between them. `--x` is
    how much of the left one shows, in percent; everything is placed from it in CSS. The pictures
    can be dragged anywhere, and the arrow keys move the handle. */
export function Compare({ comparison }: { comparison: Comparison }) {
  const { left, right, alt } = comparison;
  const root = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const show = (x: number) => {
    const to = Math.max(0, Math.min(100, x));
    root.current?.style.setProperty("--x", `${to.toFixed(2)}%`);
    if (!range.current) return;
    range.current.value = String(to);
    range.current.setAttribute("aria-valuetext", says(to));
  };
  const says = (x: number) => `${Math.round(x)} percent ${left.tag.toLowerCase()}, ${Math.round(100 - x)} percent ${right.tag.toLowerCase()}`;

  const drag = useSideDrag({ move: (share) => show(share * 100) });
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (by === undefined) return; // Home, End and Page Up/Down work as in any slider
    e.preventDefault();
    show(Number(e.currentTarget.value) + by);
  };

  return (
    <div className="compare" ref={root} {...drag}>
      <div className="compare-side right">
        <img src={`/posters/${right.image}.webp`} alt={alt} width={1200} height={900} loading="lazy" decoding="async" draggable={false} />
        <span aria-hidden="true">{right.tag}</span>
      </div>
      <div className="compare-side left" aria-hidden="true">
        <img src={`/posters/${left.image}.webp`} alt="" width={1200} height={900} loading="lazy" decoding="async" draggable={false} />
        <span>{left.tag}</span>
      </div>
      <i className="compare-bar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </i>
      <input
        ref={range} type="range" min={0} max={100} step={1} defaultValue={50}
        aria-label={`${left.tag} and ${right.tag.toLowerCase()}`} aria-valuetext={says(50)}
        onKeyDown={onKey} onInput={(e) => show(Number(e.currentTarget.value))}
      />
    </div>
  );
}
