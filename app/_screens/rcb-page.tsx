import { cx } from "../_components/ui";
import { feature } from "../_lib/chapters";
import { rcb } from "./tokens";

/** The Royal Crown Bearings header bar with its live Enquiry List count. */
export function RcbNav({ count, highlight }: { count: number; highlight?: boolean }) {
  const has = count > 0;
  return (
    <div
      className="flex h-[60px] shrink-0 items-center gap-6 border-b px-6"
      style={{ background: "rgba(5,8,15,0.94)", borderColor: "rgba(255,255,255,0.07)", color: rcb.chrome100 }}
    >
      <span className="flex items-center gap-3 text-[16px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase" style={{ color: rcb.gold }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
        </svg>
        Royal Crown Bearings
      </span>
      <span
        className={cx(
          "ml-auto flex items-center gap-3 rounded-lg border-[1.5px] px-3.5 py-[8px] text-[17px] transition-[border-color,box-shadow] duration-500",
        )}
        style={{
          borderColor: highlight ? "#e5ff00" : "rgba(255,255,255,0.16)",
          boxShadow: highlight ? "0 0 0 4px rgba(229,255,0,0.18)" : "none",
        }}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 4h7l4 4v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
          <path d="M15 4v5h5M11 13h6M11 17h4" />
        </svg>
        {feature.listLabel}
        <span
          className={cx(
            "grid h-[28px] min-w-[28px] place-items-center rounded-full px-2 font-mono text-[16px] font-bold transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
            has ? "scale-110" : "scale-100",
          )}
          style={{ background: has ? rcb.amber : rcb.ink500, color: has ? rcb.ink900 : rcb.chrome100 }}
        >
          {count}
        </span>
      </span>
    </div>
  );
}

/** "Added to Enquiry List" style toast, worded as on the live site. */
export function RcbToast({ show, title, message }: { show: boolean; title: string; message: string }) {
  return (
    <div
      className={cx(
        "absolute right-5 bottom-5 z-20 flex w-[300px] items-start gap-3.5 rounded-xl border-[1.5px] px-5 py-4 backdrop-blur-md transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
      )}
      style={{ background: "rgba(6,40,30,0.92)", borderColor: "rgba(52,211,153,0.45)" }}
    >
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full" style={{ background: "rgba(16,185,129,0.25)", color: "#6ee7b7" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="5,12 10,17 19,7" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-[19px] font-medium" style={{ color: rcb.chrome50 }}>
          {title}
        </span>
        <span className="mt-0.5 block font-mono text-[16px]" style={{ color: "rgba(226,231,240,0.85)" }}>
          {message}
        </span>
      </span>
    </div>
  );
}
