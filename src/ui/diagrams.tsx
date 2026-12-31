import type { ReactNode } from "react";
import type { Diagram, DiagramBox } from "../content";
import { cx } from "./cx";

/**
 * Simplified schematics for projects without public screenshots, drawn from data in
 * content.ts. They are ordinary boxes with real text sizes that re-flow with the width of
 * their frame (container queries in globals.css), so they stay readable on a phone.
 * The frame around a diagram carries the alt text; everything in here is decoration.
 */
export function FlowDiagram({ diagram }: { diagram: Diagram }) {
  const { above, steps, core, below } = diagram;
  return (
    <div className="flow">
      {above && <Row boxes={above} side="above" />}
      {steps && (
        <div className="flow-row flow-steps">
          {steps.map((s) => (
            <Box key={s.title} box={s}>
              {s.rows?.map((r) => (
                <i key={r}>{r}</i>
              ))}
            </Box>
          ))}
        </div>
      )}
      <div className="flow-core">
        <em>{core.tag}</em>
        {core.title && <b>{core.title}</b>}
        {core.sub && <span>{core.sub}</span>}
        {core.parts && (
          <div className="flow-parts">
            {core.parts.map((p) => (
              <div key={p.title}>
                <b>{p.title}</b>
                {p.sub && <span>{p.sub}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      {below && <Row boxes={below} side="below" />}
    </div>
  );
}

function Row({ boxes, side }: { boxes: ReadonlyArray<DiagramBox>; side: "above" | "below" }) {
  return (
    <div className={cx("flow-row", side, boxes.length > 2 && "many")}>
      {boxes.map((b) => (
        <Box key={b.title} box={b} />
      ))}
    </div>
  );
}

function Box({ box, children }: { box: DiagramBox; children?: ReactNode }) {
  return (
    <div className={cx("flow-box", box.hot && "hot")}>
      <b>{box.title}</b>
      {box.sub && <span>{box.sub}</span>}
      {children}
    </div>
  );
}
