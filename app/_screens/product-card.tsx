import type { ReactNode } from "react";
import { cx } from "../_components/ui";
import { feature } from "../_lib/chapters";
import { BearingGlyph } from "./parts";
import { rcb, tool } from "./tokens";

/**
 * The product summary for 6000-2RS at five levels of finish:
 *   0 wireframe · 1 hierarchy · 2 spacing · 3 one action · 4 the styled component
 * Every level keeps the same boxes in the same places, so stepping from one to
 * the next reads as the same card gaining detail.
 */
export type Fidelity = 0 | 1 | 2 | 3 | 4;

export const CARD_W = 800;
export const CARD_H = 372;
/** Inner layout, shared with the guides and the cursor. */
export const CARD = {
  pad: 40,
  visual: 212,
  gap: 40,
  btnH: 62,
  primaryW: 290,
  secondaryW: 164,
  btnGap: 14,
};

const t = "transition-[background-color,border-color,color,opacity,box-shadow,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

export function ProductCard({ fidelity, pressed = false, className }: { fidelity: Fidelity; pressed?: boolean; className?: string }) {
  const dark = fidelity >= 4;
  const text = fidelity >= 1;
  const p = feature.product;

  return (
    <div
      className={cx("relative flex rounded-[22px] border", t, className)}
      style={{
        width: CARD_W,
        height: CARD_H,
        padding: CARD.pad,
        gap: CARD.gap,
        background: dark ? rcb.ink800 : tool.frame,
        borderColor: dark ? "rgba(255,255,255,0.08)" : "#e2e3df",
        color: dark ? rcb.chrome50 : tool.text,
        boxShadow: dark ? "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 30px 70px -30px rgba(0,0,0,0.7)" : "0 2px 6px rgba(0,0,0,0.05)",
      }}
    >
      {/* Visual */}
      <div
        className={cx("relative grid shrink-0 place-items-center rounded-[16px] border", t)}
        style={{
          width: CARD.visual,
          height: CARD.visual,
          background: dark ? "rgba(15,20,30,0.55)" : fidelity === 0 ? tool.wire : "#f2f2ef",
          borderColor: dark ? "rgba(255,255,255,0.07)" : "transparent",
        }}
      >
        <svg className={cx("absolute inset-0 size-full", t, fidelity === 0 ? "opacity-100" : "opacity-0")} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="0" x2="100" y2="100" stroke={tool.wireStrong} strokeWidth="0.8" />
          <line x1="100" y1="0" x2="0" y2="100" stroke={tool.wireStrong} strokeWidth="0.8" />
        </svg>
        <BearingGlyph size={164} ring={dark ? rcb.chrome200 : "#9a9b96"} accent={dark ? rcb.gold : "#6b6b66"} className={cx(t, fidelity >= 1 ? "opacity-100" : "opacity-0")} />
      </div>

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Field on={text} bar={[150, 14]}>
          <span className={cx("font-mono text-[16px] tracking-[0.16em] uppercase", t)} style={{ color: dark ? "rgba(212,175,55,0.85)" : tool.muted }}>
            {p.family}
          </span>
        </Field>
        <Field on={text} bar={[300, 50]} className="mt-[10px]">
          <span className="block font-mono text-[60px] leading-none font-bold tracking-[-0.03em]">{p.code}</span>
        </Field>
        <Field on={text} bar={[236, 18]} className="mt-[14px]">
          <span className={cx("font-mono text-[23px]", t)} style={{ color: dark ? "rgba(194,204,219,0.85)" : tool.muted }}>
            {p.dimensions}
          </span>
        </Field>
        <Field on={text} bar={[122, 30]} className="mt-[16px]" round>
          <span
            className={cx("inline-flex items-center gap-2 rounded-full px-3.5 py-[6px] font-mono text-[15px] tracking-[0.14em] uppercase", t)}
            style={{ background: dark ? "rgba(16,185,129,0.14)" : "#ececE8", color: dark ? rcb.emerald : "#5d5d58" }}
          >
            <span className="size-2 rounded-full" style={{ background: dark ? rcb.emerald : "#8a8a84" }} />
            {p.availability}
          </span>
        </Field>

        <div className="mt-auto flex" style={{ gap: CARD.btnGap }}>
          <Button fidelity={fidelity} primary pressed={pressed} width={CARD.primaryW} label={feature.action} />
          <Button fidelity={fidelity} width={CARD.secondaryW} label={feature.secondaryAction} />
        </div>
      </div>
    </div>
  );
}

function Button({ fidelity, primary, pressed, width, label }: { fidelity: Fidelity; primary?: boolean; pressed?: boolean; width: number; label: string }) {
  const dark = fidelity >= 4;
  const filled = primary && fidelity >= 3;
  return (
    <span
      className={cx("relative flex items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] text-[21px] font-medium", t, pressed && "scale-[0.96]")}
      style={{
        width,
        height: CARD.btnH,
        background: filled ? rcb.gold : dark ? "rgba(21,27,40,0.5)" : "transparent",
        borderColor: filled ? rcb.gold : dark ? "rgba(255,255,255,0.2)" : fidelity === 0 ? tool.wireStrong : "#a9a9a4",
        color: filled ? rcb.ink900 : dark ? rcb.chrome50 : tool.text,
      }}
    >
      <span className={cx("absolute inset-x-8 top-1/2 h-[14px] -translate-y-1/2 rounded-full", t, fidelity === 0 ? "opacity-100" : "opacity-0")} style={{ background: tool.wire }} />
      <span className={cx("flex items-center gap-2.5 whitespace-nowrap", t, fidelity === 0 ? "opacity-0" : "opacity-100")}>
        {primary ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 4h7l4 4v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
            <path d="M15 4v5h5M11 13h6M11 17h4M5 8H3M5 13H3M5 18H3" />
          </svg>
        ) : null}
        {label}
      </span>
    </span>
  );
}

/** A piece of text that shows as a grey bar in the wireframe. */
function Field({ on, bar, children, className, round }: { on: boolean; bar: [number, number]; children: ReactNode; className?: string; round?: boolean }) {
  return (
    <div className={cx("relative w-fit", className)}>
      <span
        aria-hidden="true"
        className={cx("absolute top-1/2 left-0 -translate-y-1/2", t, on ? "opacity-0" : "opacity-100", round ? "rounded-full" : "rounded-[4px]")}
        style={{ width: bar[0], height: bar[1], background: tool.wire }}
      />
      <div className={cx(t, on ? "opacity-100" : "opacity-0")}>{children}</div>
    </div>
  );
}
