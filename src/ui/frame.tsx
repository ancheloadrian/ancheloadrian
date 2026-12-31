import type { Project } from "../content";
import { Screen } from "../screens/screen";
import { SCREEN_H, SCREEN_W } from "../screens/tokens";
import { FlowDiagram } from "./diagrams";
import { FitBox } from "./shared";

/** The picture on a project row or a case study, with its caption. */
export function Frame({ p }: { p: Project }) {
  const v = p.preview;
  return (
    <figure className="frame">
      {v.type === "screen" ? (
        <div className="frame-inner" role="img" aria-label={v.alt}>
          <FitBox width={SCREEN_W} height={SCREEN_H}>
            {/* Delivery, step 3: the finished page, live */}
            <Screen chapter={3} step={2} />
          </FitBox>
        </div>
      ) : v.type === "image" ? (
        <div className="frame-inner">
          <img src={v.src} width={v.width} height={v.height} alt={v.alt} loading="lazy" decoding="async" />
        </div>
      ) : (
        <div className="frame-inner diagram" role="img" aria-label={v.alt}>
          <FlowDiagram diagram={v.diagram} />
        </div>
      )}
      <figcaption>{v.caption}</figcaption>
    </figure>
  );
}
