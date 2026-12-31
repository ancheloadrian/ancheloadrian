import type { CSSProperties, ReactNode } from "react";
import { cx } from "../ui/cx";
import { feature } from "../content";
import { Code, LimeCursor, WindowBar } from "./parts";
import { CARD, CARD_H, CARD_W, ProductCard, type Fidelity } from "./product-card";
import { RcbNav, RcbToast } from "./rcb-page";
import { BAR_H, rcb, SCREEN_H, SCREEN_W, tool } from "./tokens";

/**
 * The laptop screen: a pure function of where the story is.
 *   chapter -1  the settled workspace, before the first change
 *   chapter 0–3 Design, Frontend, Backend & data, Delivery
 *   step 0–3    the state within that chapter
 * The product card is one element through Design and Frontend, so the
 * wireframe visibly turns into the working component. The lime cursor is the
 * thread of the action: it draws, selects, clicks, and becomes the trace.
 */
export type ScreenState = { chapter: number; step: number };

const BODY_H = SCREEN_H - BAR_H;
const NAV_H = 60;
const ease = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

type Place = { x: number; y: number; s: number; o: number };

function cardPlacement({ chapter, step }: ScreenState): Place {
  const onCanvas = { x: (SCREEN_W - CARD_W) / 2, y: BAR_H + (BODY_H - CARD_H) / 2 + 14, s: 1, o: 1 };
  const onPage = { x: (SCREEN_W - CARD_W) / 2, y: BAR_H + NAV_H + (BODY_H - NAV_H - CARD_H) / 2, s: 1, o: 1 };
  if (chapter < 0) return { ...onCanvas, o: 0 };
  if (chapter === 0) return onCanvas;
  if (chapter === 1) {
    if (step === 0) return onPage;
    const s = 0.74;
    return { x: (SCREEN_W - CARD_W * s) / 2, y: SCREEN_H - CARD_H * s - 26, s, o: 1 };
  }
  if (chapter === 3 && step >= 2) return onPage;
  return { ...onPage, o: 0 };
}

function primaryCenter(c: Place) {
  return {
    x: c.x + (CARD.pad + CARD.visual + CARD.gap + CARD.primaryW / 2) * c.s,
    y: c.y + (CARD_H - CARD.pad - CARD.btnH / 2) * c.s,
  };
}

export function cursorPlacement(state: ScreenState): { x: number; y: number; o: number; pressed?: boolean } {
  const { chapter, step } = state;
  const c = cardPlacement(state);
  const b = primaryCenter(c);
  if (chapter < 0) return { x: c.x + 40, y: c.y + 40, o: 1 };
  if (chapter === 0) {
    return [
      { x: c.x + 120, y: c.y + 150, o: 1 },
      { x: c.x + 600, y: c.y + 96, o: 1 },
      { x: c.x + 690, y: c.y + 232, o: 1 },
      { x: b.x + 70, y: b.y + 14, o: 1 },
    ][step];
  }
  if (chapter === 1) {
    if (step === 0) return { x: b.x + 70, y: b.y + 14, o: 1 };
    if (step === 1) return { x: b.x + 90, y: b.y + 40, o: 1 };
    if (step === 2) return { x: b.x - 8, y: b.y - 4, o: 1, pressed: true };
    return { x: SCREEN_W - 70, y: BAR_H + 38, o: 1 };
  }
  return { x: SCREEN_W - 70, y: BAR_H + 38, o: 0 };
}

/** Where the eyes should rest on the screen for a state (screen pixels). */
export function screenFocus(state: ScreenState): { x: number; y: number } {
  const c = cursorPlacement(state);
  if (c.o > 0) return { x: c.x + 14, y: c.y + 14 };
  if (state.chapter === 2) return { x: 52 + (state.step * (SCREEN_W - 104)) / 3, y: BAR_H + 140 };
  if (state.chapter === 3 && state.step >= 3) return { x: SCREEN_W - 246, y: BAR_H + 170 };
  return { x: SCREEN_W / 2, y: SCREEN_H / 2 };
}

export function Screen({ chapter, step, className, style }: ScreenState & { className?: string; style?: CSSProperties }) {
  const state = { chapter, step };
  const card = cardPlacement(state);
  const cursor = cursorPlacement(state);
  const inDesign = chapter <= 0;
  const inFront = chapter === 1;
  const inBack = chapter === 2;
  const inDeliver = chapter === 3;
  const pageVisible = inFront || (inDeliver && step >= 2);
  const dark = !inDesign;
  const fidelity: Fidelity = chapter < 0 ? 0 : chapter === 0 ? (step as Fidelity) : 4;
  const count = (inFront && step >= 3) || inDeliver ? 1 : 0;

  const title = inDesign
    ? `Design · Product card · ${feature.product.code}`
    : inBack
      ? "Request flow · Supabase + Cloudflare"
      : inDeliver && step < 2
        ? `${step === 0 ? "Build" : "Deploy"} · Cloudflare Pages`
        : `${feature.site}/product/…`;

  return (
    <div
      className={cx("screen-root relative overflow-hidden select-none", className)}
      style={{ width: SCREEN_W, height: SCREEN_H, background: dark ? rcb.ink900 : tool.canvas, ...style }}
      aria-hidden="true"
    >
      <WindowBar title={title} dark={dark} />

      {/* Design canvas: dotted grid, frame label, guides and the selection. */}
      <Layer show={inDesign} top={BAR_H}>
        <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(${tool.dot} 1.3px, transparent 1.3px)`, backgroundSize: "26px 26px" }} />
        <div className="absolute font-mono text-[17px] text-[#6f6f69]" style={{ left: card.x, top: card.y - BAR_H - 32 }}>
          Product card · {feature.product.code}
        </div>
        <div
          className={cx("absolute rounded-[22px] border-2 border-dashed border-[#b3b4af] transition-opacity", ease, chapter < 0 ? "opacity-100" : "opacity-0")}
          style={{ left: card.x, top: card.y - BAR_H, width: CARD_W, height: CARD_H }}
        >
          <span className="absolute inset-0 grid place-items-center text-[22px] text-[#8a8a84]">Empty frame</span>
        </div>
        <SpacingGuides show={chapter === 0 && step === 2} x={card.x} y={card.y - BAR_H} />
        <Selection show={chapter === 0 && step === 3} card={card} />
      </Layer>

      {/* The product page around the card (Frontend, and the live site in Delivery). */}
      <Layer show={pageVisible} top={BAR_H}>
        <RcbNav count={count} highlight={inFront && step === 3} />
        <RcbToast show={inFront && step === 3} title="Added to Enquiry List" message={feature.product.code} />
      </Layer>

      {/* The click handler, above the live component. */}
      <Layer show={inFront && step >= 1} top={BAR_H + NAV_H}>
        <div className="absolute inset-x-6 top-5 rounded-[14px] border border-white/[0.08] bg-[#0b0e14] py-4">
          <div className="mb-2 px-5 font-mono text-[15px] text-[#8b95a8]">src/pages/product/[id].astro</div>
          <Code
            code={`addBtn?.addEventListener('click', () => {\n  const product = JSON.parse(addBtn.dataset.product!);\n  window.rcbList?.add(product);\n});`}
            highlight={step === 1 ? [1] : [3]}
            dim
            fontSize={19}
          />
        </div>
      </Layer>

      {/* The one card, carried from wireframe to working component. */}
      <div
        className={cx("absolute top-0 left-0 z-10 origin-top-left transition-[transform,opacity]", ease)}
        style={{ transform: `translate(${card.x}px, ${card.y}px) scale(${card.s})`, opacity: card.o }}
      >
        <ProductCard fidelity={fidelity} pressed={inFront && step === 2} />
      </div>

      <Layer show={inBack} top={BAR_H}>
        <BackendFlow step={step} />
      </Layer>

      <Layer show={inDeliver && step < 2} top={BAR_H}>
        <DeliveryShip step={step} />
      </Layer>

      <Layer show={inDeliver && step >= 3} top={BAR_H} className="z-20">
        <PushNotification />
      </Layer>

      <LimeCursor pressed={cursor.pressed} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, opacity: cursor.o }} />
    </div>
  );
}

function Layer({ show, children, className, top = 0 }: { show: boolean; children: ReactNode; className?: string; top?: number }) {
  return (
    <div className={cx("absolute inset-x-0 bottom-0 transition-opacity", ease, show ? "opacity-100" : "pointer-events-none opacity-0", className)} style={{ top }}>
      {children}
    </div>
  );
}

/* Design ------------------------------------------------------------------- */

function SpacingGuides({ show, x, y }: { show: boolean; x: number; y: number }) {
  const g = (style: CSSProperties, label: string, vertical?: boolean, labelAbove?: boolean) => (
    <div className="absolute flex items-center justify-center" style={style}>
      <div className={cx("absolute", vertical ? "inset-y-0 left-1/2 w-[2px]" : "inset-x-0 top-1/2 h-[2px]")} style={{ background: tool.guide }} />
      <span
        className={cx("relative rounded-[4px] px-1.5 py-0.5 font-mono text-[16px] leading-none text-white", labelAbove && "-translate-y-[46px]")}
        style={{ background: tool.guide }}
      >
        {label}
      </span>
    </div>
  );
  const infoX = x + CARD.pad + CARD.visual + CARD.gap;
  return (
    <div className={cx("absolute inset-0 z-20 transition-opacity", ease, show ? "opacity-100" : "opacity-0")}>
      {g({ left: x, top: y + 150, width: CARD.pad, height: 26 }, "40")}
      {g({ left: x + CARD.pad + CARD.visual, top: y + 150, width: CARD.gap, height: 26 }, "40")}
      {g({ left: infoX + CARD.primaryW, top: y + CARD_H - CARD.pad - CARD.btnH, width: CARD.btnGap, height: CARD.btnH }, "14", false, true)}
      {g({ left: infoX + 330, top: y, width: 26, height: CARD.pad }, "40", true)}
      <div className="absolute rounded-[12px] border-2 border-dashed" style={{ borderColor: `${tool.guide}99`, left: x + CARD.pad, top: y + CARD.pad, width: CARD_W - 2 * CARD.pad, height: CARD_H - 2 * CARD.pad }} />
    </div>
  );
}

function Selection({ show, card }: { show: boolean; card: Place }) {
  const left = card.x + CARD.pad + CARD.visual + CARD.gap - 7;
  const top = card.y - BAR_H + CARD_H - CARD.pad - CARD.btnH - 7;
  return (
    <div className={cx("absolute z-20 transition-opacity", ease, show ? "opacity-100" : "opacity-0")} style={{ left, top }}>
      <div className="relative rounded-[13px] border-[3px]" style={{ width: CARD.primaryW + 14, height: CARD.btnH + 14, borderColor: tool.lime }}>
        {["-top-[7px] -left-[7px]", "-top-[7px] -right-[7px]", "-bottom-[7px] -left-[7px]", "-right-[7px] -bottom-[7px]"].map((pos) => (
          <span key={pos} className={cx("absolute size-[12px] border-2 border-[#222220]", pos)} style={{ background: tool.lime }} />
        ))}
        <span className="absolute top-[calc(100%+10px)] left-0 rounded-[7px] px-3 py-1.5 text-[18px] font-semibold whitespace-nowrap text-[#222220]" style={{ background: tool.lime }}>
          One filled action
        </span>
      </div>
    </div>
  );
}

/* Backend & data ------------------------------------------------------------- */

const RAIL = ["Device", "Form", "Supabase", "Function"];

function BackendFlow({ step }: { step: number }) {
  const d = feature.demo;
  return (
    <div className="absolute inset-0 bg-[#05080f] px-10 pt-7">
      {/* Progress rail: the lime trace follows the request from stop to stop. */}
      <div className="relative flex justify-between">
        <div className="absolute top-[13px] right-[52px] left-[52px] h-[3px] bg-white/10" />
        <div
          className={cx("absolute top-[13px] left-[52px] h-[3px] origin-left transition-transform", ease)}
          style={{ right: 52, background: tool.lime, transform: `scaleX(${step / 3})` }}
        />
        {RAIL.map((label, i) => (
          <div key={label} className="relative flex w-[104px] flex-col items-center gap-2">
            <span
              className={cx("grid size-[29px] place-items-center rounded-full font-mono text-[15px] font-bold transition-colors", ease)}
              style={{ background: step >= i ? tool.lime : "#1c2333", color: step >= i ? "#222220" : "#c2ccdb" }}
            >
              {i + 1}
            </span>
            <span className={cx("text-[17px] transition-colors", ease, step >= i ? "text-[#f4f6fa]" : "text-[#7d879a]")}>{label}</span>
          </div>
        ))}
      </div>

      <div className="relative mt-6 h-[400px]">
        <Card show={step === 0} title="Kept on this device" kicker="Browser · localStorage">
          <div className="font-mono text-[18px] text-[#8b95a8]">{feature.storageKey}</div>
          <pre className="mt-3 rounded-[10px] border border-[#e5ff00]/40 bg-[#e5ff00]/[0.07] px-5 py-4 font-mono text-[22px] leading-[1.45] text-[#f4f6fa]">{`[{ "id": ${d.productId},
   "code": "${feature.product.code}" }]`}</pre>
          <p className="mt-4 text-[20px] text-[#c2ccdb]">Nothing is sent until the buyer asks for a quote.</p>
        </Card>

        <Card show={step === 1} title="Sent with the buyer’s details" kicker="/enquiry-list · all fields required">
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Name", d.buyer],
              ["Phone", d.phone],
              ["Email", d.email],
              ["Message", d.message],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[10px] border border-white/12 bg-black/30 px-4 py-2.5">
                <span className="block font-mono text-[14px] tracking-[0.12em] text-[#8b95a8] uppercase">
                  {k} <span className="text-[#ffb347]">*</span>
                </span>
                <span className="text-[19px] text-[#f4f6fa]">{v}</span>
              </div>
            ))}
          </div>
          <span className="mt-4 inline-flex h-[54px] items-center rounded-[10px] px-6 text-[20px] font-medium" style={{ background: rcb.gold, color: rcb.ink900 }}>
            Send enquiry
          </span>
        </Card>

        <Card show={step === 2} title="Stored in Supabase" kicker="One enquiry, one row per part">
          <Table name="enquiries" cols={["id", "name", "source"]} row={[String(d.enquiryId), d.buyer, "enquiry-list"]} />
          <Table name="enquiry_items" cols={["enquiry_id", "product_id", "quantity"]} row={[String(d.enquiryId), String(d.productId), "1"]} className="mt-4" />
        </Card>

        <Card show={step === 3} title="Team notified" kicker="Cloudflare Pages Function">
          <code className="block font-mono text-[19px] text-[#c3e88d]">
            POST /api/notify-enquiry <span className="text-[#f4f6fa]">{`{ "enquiryId": ${d.enquiryId} }`}</span>
          </code>
          <ul className="mt-4 grid gap-2.5">
            {["Id is a positive integer", "Enquiry re-read from Supabase", "Push notification sent"].map((c) => (
              <li key={c} className="flex items-center gap-3 text-[21px] text-[#f4f6fa]">
                <span className="grid size-7 place-items-center rounded-full" style={{ background: tool.lime, color: "#222220" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="5,12 10,17 19,7" />
                  </svg>
                </span>
                {c}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function Card({ show, title, kicker, children }: { show: boolean; title: string; kicker: string; children: ReactNode }) {
  return (
    <div
      className={cx(
        "absolute inset-0 rounded-[18px] border-[1.5px] bg-[#0a0e14] px-8 py-7 transition-[opacity,transform]",
        ease,
        show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
      )}
      style={{ borderColor: show ? "rgba(229,255,0,0.55)" : "rgba(255,255,255,0.08)" }}
    >
      <div className="font-mono text-[15px] tracking-[0.12em] text-[#8b95a8] uppercase">{kicker}</div>
      <div className="mt-1 mb-5 text-[32px] leading-tight font-medium text-[#f4f6fa]">{title}</div>
      {children}
    </div>
  );
}

function Table({ name, cols, row, className }: { name: string; cols: string[]; row: string[]; className?: string }) {
  return (
    <div className={cx("overflow-hidden rounded-[12px] border border-white/12", className)}>
      <div className="bg-white/[0.06] px-4 py-2 font-mono text-[17px] text-[#ffcb6b]">{name}</div>
      <div className="grid grid-cols-3 border-t border-white/10 font-mono text-[15px] text-[#8b95a8]">
        {cols.map((c) => (
          <span key={c} className="truncate px-4 py-1.5">
            {c}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 border-t border-white/10 bg-[#e5ff00]/[0.08] font-mono text-[19px] text-[#f4f6fa]">
        {row.map((c, i) => (
          <span key={i} className="truncate px-4 py-2">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Delivery ------------------------------------------------------------------------ */

function DeliveryShip({ step }: { step: number }) {
  const lines: Array<[string, string]> = [
    ["$ npm run build", "#f4f6fa"],
    ["Catalogue read from Supabase", "#c2ccdb"],
    ["A static page per category and product", "#c2ccdb"],
    ["Sitemap skips /admin and /enquiry-list", "#c2ccdb"],
    ["✓ dist/ ready to deploy", "#c3e88d"],
  ];
  return (
    <div className="absolute inset-0 bg-[#05080f] px-10 py-8">
      <div className={cx("absolute inset-x-10 top-8 rounded-[18px] border-[1.5px] border-white/[0.09] bg-[#0b0e14] px-8 py-7 transition-[opacity,transform]", ease, step === 0 ? "opacity-100" : "-translate-y-3 opacity-0")}>
        <div className="mb-4 font-mono text-[15px] tracking-[0.12em] text-[#8b95a8] uppercase">Build · in summary</div>
        <div className="font-mono text-[22px] leading-[1.85]">
          {lines.map(([l, c]) => (
            <div key={l} style={{ color: c }}>
              {l}
            </div>
          ))}
        </div>
      </div>
      <div
        className={cx("absolute inset-x-10 top-8 rounded-[18px] border-[1.5px] bg-[#0b0e14] px-8 py-7 transition-[opacity,transform]", ease, step === 1 ? "opacity-100" : "translate-y-3 opacity-0")}
        style={{ borderColor: "rgba(229,255,0,0.55)" }}
      >
        <div className="font-mono text-[15px] tracking-[0.12em] text-[#8b95a8] uppercase">Cloudflare Pages · Production</div>
        <div className="mt-3 flex items-center gap-3.5 text-[34px] font-medium text-[#f4f6fa]">
          <span className="size-4 rounded-full" style={{ background: tool.lime, boxShadow: "0 0 0 6px rgba(229,255,0,0.18)" }} />
          {feature.site}
        </div>
        <div className="mt-7 grid gap-3 text-[20px]">
          {[
            ["Static pages", "dist/"],
            ["Function", "/api/notify-enquiry"],
            ["Push keys", "set in Cloudflare, not in the browser"],
            ["New products", "go live with a redeploy"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-6 border-b border-white/[0.08] pb-3">
              <span className="text-[#8b95a8]">{k}</span>
              <span className="text-right font-mono text-[18px] text-[#e2e7f0]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The alert the team receives, laid out like notify-enquiry.ts builds it. */
export function PushNotification({ className }: { className?: string }) {
  const d = feature.demo;
  return (
    <div
      className={cx("absolute top-[86px] right-[36px] w-[420px] rounded-[22px] border-[3px] bg-[#f4f4f1] px-6 py-5 text-[#1c1c1a] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)]", className)}
      style={{ borderColor: tool.lime }}
    >
      <div className="flex items-center gap-2.5 text-[16px] text-[#66665f]">
        <span className="grid size-7 place-items-center rounded-[7px] bg-[#222220] text-white">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </span>
        Push notification <span className="ml-auto">now</span>
      </div>
      <div className="mt-3 text-[22px] leading-snug font-semibold">New enquiry from {d.buyer}</div>
      <div className="mt-1.5 text-[18px] leading-[1.5] text-[#3a3a37]">
        {d.phone} · {d.email}
        <br />1 product ({feature.product.code})
        <br />
        {d.message}
        <br />
        via enquiry-list
      </div>
    </div>
  );
}
