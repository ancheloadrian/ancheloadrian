import type { ReactNode } from "react";
import { cx } from "./ui";

/**
 * Labelled schematics for projects without public screenshots. They are drawn
 * from the CV's own wording and say so; replace a project's preview with an
 * image in content.ts when you have a real screenshot you can show.
 */

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  strong,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  strong?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cx(
        "absolute flex flex-col justify-center rounded-[14px] border px-4",
        strong ? "border-ink bg-ink text-paper" : "border-ink/25 bg-paper text-ink",
      )}
      style={{ left: x, top: y, width: w, height: h }}
    >
      <span className="text-[15px] leading-tight font-medium">{title}</span>
      {sub && <span className={cx("mt-1 font-mono text-[11px] leading-snug", strong ? "text-paper/70" : "text-ink-muted")}>{sub}</span>}
      {children}
    </div>
  );
}

function Canvas({ children, note }: { children: ReactNode; note: string }) {
  return (
    <div className="relative h-[560px] w-[900px] font-sans">
      {children}
      <p className="absolute right-0 bottom-0 left-0 font-mono text-[11px] text-ink-muted">{note}</p>
    </div>
  );
}

const line = "stroke-ink/45";

export function HerthBussDiagram() {
  return (
    <Canvas note="Simplified from the CV. Areas of work, not the real module names.">
      <svg className="absolute inset-0" width="900" height="560" fill="none" aria-hidden="true">
        <path d="M200 92 H300" className={line} strokeWidth="1.25" markerEnd="url(#hb-a)" />
        <path d="M600 92 H700" stroke="#222220" strokeWidth="2.5" />
        <path d="M600 92 H700" stroke="#e5ff00" strokeWidth="1.5" strokeDasharray="6 5" />
        <path d="M450 232 V292" className={line} strokeWidth="1.25" />
        <path d="M600 200 C 660 200, 660 300, 700 300" className={line} strokeWidth="1.25" />
        <path d="M300 200 C 240 200, 240 300, 200 300" className={line} strokeWidth="1.25" />
        <path d="M450 392 V430" className={line} strokeWidth="1.25" />
        <defs>
          <marker id="hb-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0 8 4 0 8" fill="none" stroke="#222220" strokeOpacity=".45" />
          </marker>
        </defs>
      </svg>
      <Box x={0} y={56} w={200} h={72} title="Storefront & admin" sub="customers · administrators" />
      <div className="absolute rounded-[18px] border border-dashed border-ink/30 p-3" style={{ left: 300, top: 24, width: 300, height: 208 }}>
        <span className="font-mono text-[11px] text-ink-muted">Azure App Service</span>
        <div className="mt-2 rounded-[12px] bg-ink px-4 py-3 text-paper">
          <span className="text-[15px] font-medium">.NET 8 modular monolith</span>
          <span className="block font-mono text-[11px] text-paper/70">ASP.NET Core · C#</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-[10.5px] leading-tight">
          {["Accounts & migration", "Catalogue sync", "Pricing & orders"].map((m) => (
            <span key={m} className="rounded-[7px] border border-ink/20 bg-paper px-1.5 py-2 text-center">
              {m}
            </span>
          ))}
        </div>
      </div>
      <Box x={700} y={56} w={200} h={72} title="SAP ERP" sub="SOAP · pricing, inventory, orders" />
      <Box x={0} y={264} w={200} h={72} title="Microsoft Entra ID" sub="admin SSO · RBAC · audit log" />
      <Box x={700} y={264} w={200} h={72} title="Product data" sub="external REST APIs" />
      <Box x={350} y={292} w={200} h={100} title="Background jobs" sub="scheduled sync keeps systems consistent" />
      <Box x={350} y={430} w={200} h={72} title="SQL Server" sub="isolated customer data" strong />
    </Canvas>
  );
}

export function VouchDiagram() {
  return (
    <Canvas note="Simplified from the CV. The flow of a proposal, not the real interface.">
      <svg className="absolute inset-0" width="900" height="560" fill="none" aria-hidden="true">
        <path d="M330 200 H420" stroke="#222220" strokeWidth="2.5" />
        <path d="M330 200 H420" stroke="#e5ff00" strokeWidth="1.5" strokeDasharray="6 5" />
        <path d="M620 200 H700" className={line} strokeWidth="1.25" />
        <path d="M520 300 V380" className={line} strokeWidth="1.25" />
      </svg>
      <div className="absolute rounded-[18px] border border-ink/25 bg-paper p-4" style={{ left: 0, top: 40, width: 330, height: 330 }}>
        <span className="font-mono text-[11px] text-ink-muted">Proposal builder · in-app</span>
        <div className="mt-3 grid gap-2">
          {[
            ["Introduction", "w-3/4"],
            ["What we offer", "w-full"],
            ["Pricing", "w-2/3"],
            ["Terms", "w-1/2"],
          ].map(([t, w], i) => (
            <div key={t} className={cx("flex items-center gap-2 rounded-[10px] border px-3 py-2.5", i === 1 ? "border-ink bg-ink text-paper" : "border-ink/20")}>
              <span className="font-mono text-[10px] opacity-60">⋮⋮</span>
              <span className="text-[13px] font-medium">{t}</span>
              <span className={cx("ml-auto h-1.5 rounded-full", w, i === 1 ? "bg-paper/40" : "bg-ink/15")} />
            </div>
          ))}
        </div>
      </div>
      <Box x={420} y={150} w={200} h={100} title="Share link" sub="public proposal route" />
      <Box x={700} y={150} w={200} h={100} title="Qualified lead" sub="back to the referrer" strong />
      <Box x={420} y={380} w={200} h={88} title="Server-side rendering" sub="Next.js · performance & SEO" />
      <Box x={0} y={420} w={330} h={64} title=".NET 8 Minimal API" sub="REST APIs · business workflows" />
    </Canvas>
  );
}

export function BrainsafeDiagram() {
  return (
    <Canvas note="Simplified from the CV. How the pieces relate, not the real architecture.">
      <svg className="absolute inset-0" width="900" height="560" fill="none" aria-hidden="true">
        <path d="M450 252 V300" stroke="#222220" strokeWidth="2.5" />
        <path d="M450 252 V300" stroke="#e5ff00" strokeWidth="1.5" strokeDasharray="6 5" />
        <path d="M350 160 C 260 160, 260 100, 200 100" className={line} strokeWidth="1.25" />
        <path d="M550 160 C 640 160, 640 100, 700 100" className={line} strokeWidth="1.25" />
      </svg>
      <Box x={0} y={60} w={200} h={88} title="React web app" sub="built and maintained by me" />
      <div className="absolute flex gap-3" style={{ left: 700, top: 30 }}>
        {["iOS", "Android"].map((p) => (
          <div key={p} className="grid h-[150px] w-[90px] place-items-center rounded-[18px] border border-ink/25 bg-paper">
            <span className="text-[14px] font-medium">{p}</span>
          </div>
        ))}
      </div>
      <Box x={350} y={112} w={200} h={140} title=".NET backend" sub="REST APIs · Azure · Azure Functions" strong />
      <Box x={350} y={300} w={200} h={96} title="Database" sub="queries tuned for faster responses" />
      <div className="absolute font-mono text-[11px] leading-relaxed text-ink-muted" style={{ left: 600, top: 300, width: 280 }}>
        Sole full-stack developer in a five-person team. Release deployments and live production support.
      </div>
    </Canvas>
  );
}

export const diagrams = {
  "herth-buss": HerthBussDiagram,
  "vouch-sales": VouchDiagram,
  brainsafe: BrainsafeDiagram,
} as const;
