import type { ReactNode } from "react";
import { images, threeD, video, visuals, type Point } from "../content";
import { Compare } from "./compare";
import { BandHead } from "./shared";
import { EditingDesk } from "./video";

/** Visuals: the three things Adrian makes besides software, each with something to try. Video has the
    row to itself; Images and 3D share the next one. The landing's cards lead to each block. */
export function Visuals() {
  return (
    <section id="visuals" className="band" aria-labelledby="visuals-title">
      <BandHead id="visuals-title" title={visuals.title} />
      {/* beside the film on wide screens: the section's introduction at the top, Video at the bottom */}
      <div id="video" className="visual-lead">
        <p className="statement">{visuals.intro}</p>
        <Picture caption={video.film.caption}>
          <EditingDesk />
        </Picture>
        <Words id="visual-video" {...video} />
      </div>
      <div className="visual-pair">
        <article id="images" className="visual" aria-labelledby="visual-images">
          <Picture caption={images.comparison.caption}>
            <Compare comparison={images.comparison} />
          </Picture>
          <Words id="visual-images" {...images} />
        </article>
        <article id="3d" className="visual" aria-labelledby="visual-3d">
          <Picture caption={threeD.comparison.caption}>
            <Compare comparison={threeD.comparison} />
          </Picture>
          <Words id="visual-3d" {...threeD} />
        </article>
      </div>
    </section>
  );
}

function Picture({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="frame">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** The same shape as a project's text: a title, a few labelled lines and the way on. */
function Words({ id, label, points, links }: { id: string; label: string; points: ReadonlyArray<Point>; links: ReadonlyArray<{ label: string; href: string }> }) {
  return (
    <div className="visual-words">
      <h3 id={id} className="display">{label}</h3>
      <dl>
        {points.map((p) => (
          <div key={p.title}>
            <dt>{p.title}</dt>
            <dd>{p.body}</dd>
          </div>
        ))}
      </dl>
      <div className="links">
        {links.map((l, k) => (
          <a key={l.label} className={`btn ${k === 0 ? "primary" : ""}`} href={l.href}>
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
