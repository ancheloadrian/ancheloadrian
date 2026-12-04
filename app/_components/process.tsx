import { chapters, demoNote, feature, type Chapter } from "../_lib/chapters";
import { ChapterNav, ChapterPanels } from "./process-client";
import FitScreen from "./fit-screen";
import { SectionLabel } from "./ui";

/**
 * How I work. In the live layout the copy column is pinned while the scene
 * (drawn by the sticky layer above) plays each chapter; the empty spacers
 * after it give each chapter its stretch of scroll and are the targets of the
 * chapter links. In the static layout every chapter is laid out in turn with
 * a flat preview of its screen.
 */
export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" data-scene-beat="process" className="process relative">
      <div className="process-stage" data-process-stage>
        <div className="process-copy">
          <div className="process-intro">
            <SectionLabel id="process-title">How I work</SectionLabel>
            <p className="mt-5 max-w-[30rem] text-[1.0625rem] leading-relaxed font-normal text-ink-muted md:text-lg md:font-light md:text-ink">
              One real feature, start to finish: a buyer adding a bearing to the enquiry list on{" "}
              <a href={feature.siteUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-[0.5px] underline-offset-[0.3em] hover:decoration-transparent">
                {feature.project}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              , followed through every layer I built.
            </p>
          </div>

          <ChapterNav chapters={chapters} />

          <ChapterPanels>
            {chapters.map((chapter, index) => (
              <ChapterArticle key={chapter.id} chapter={chapter} index={index} />
            ))}
          </ChapterPanels>
        </div>
      </div>

      {/* Live layout only: scroll length for the hold and each chapter. */}
      <div className="process-spacers only-live" aria-hidden="true">
        <div data-scene-segment="hold" className="h-[45svh]" />
        {chapters.map((chapter) => (
          <div key={chapter.id} id={chapter.id} data-scene-segment={chapter.id} className="h-[125svh]" />
        ))}
        {/* The stage scrolls away over this last stretch. */}
        <div data-scene-segment="release" className="h-svh" />
      </div>
    </section>
  );
}

function ChapterArticle({ chapter, index }: { chapter: Chapter; index: number }) {
  return (
    <article
      id={`chapter-${chapter.id}`}
      aria-labelledby={`chapter-${chapter.id}-title`}
      data-chapter-panel={index}
      data-active={index === 0 ? "true" : "false"}
      className="chapter-panel"
    >
      <div className="chapter-text">
        <p className="type-label flex items-center gap-4 text-ink-muted">
          <span className="font-mono text-[0.6875rem] tracking-normal">{chapter.number}</span>
          <span>{chapter.label}</span>
        </p>
        <h3 id={`chapter-${chapter.id}-title`} className="mt-2 text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-light tracking-[-0.01em]">
          {chapter.title}
        </h3>
        <p className="mt-3 max-w-[32rem] text-base leading-relaxed font-normal text-ink-muted md:text-[1.0625rem]">
          {chapter.summary}
        </p>
        <Detail chapter={chapter} />
        <p className="chapter-note mt-4 max-w-[32rem] text-[0.8125rem] leading-snug text-ink-muted">{demoNote}</p>
      </div>

      {/* Flat preview of the chapter's final screen, for the static layout. */}
      <div className="chapter-preview only-static">
        <FitScreen chapter={index} step={chapter.steps.length - 1} label={`${chapter.title}: ${chapter.steps.join(", ")}`} />
      </div>
    </article>
  );
}

function Detail({ chapter }: { chapter: Chapter }) {
  const d = chapter.detail;
  return (
    <div className="chapter-detail mt-5 max-w-[32rem] border-t border-line pt-4">
      <p className="type-label flex items-center gap-2 text-ink">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-lime ring-1 ring-ink/70" />
        {d.heading}
      </p>
      {d.kind === "decision" && <p className="mt-2 text-[0.9375rem] leading-relaxed font-normal">{d.body}</p>}
      {d.kind === "code" && (
        <figure className="mt-2">
          <pre className="overflow-x-auto rounded-xl bg-graphite p-3.5 font-mono text-[0.75rem] leading-[1.6] text-paper">
            <code>{d.code}</code>
          </pre>
          <figcaption className="mt-1.5 font-mono text-[0.6875rem] text-ink-muted">{d.file}</figcaption>
        </figure>
      )}
      {d.kind === "steps" && (
        <ol className="mt-2 grid gap-2">
          {d.items.map((item, i) => (
            <li key={item.title} className="grid grid-cols-[1.25rem_1fr] gap-x-2 text-[0.9375rem] leading-snug">
              <span className="font-mono text-[0.6875rem] leading-[1.6] text-ink-muted">{i + 1}</span>
              <span>
                <span className="font-medium">{item.title}.</span>{" "}
                <span className="step-body font-normal text-ink-muted">{item.body}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {d.kind === "facts" && (
        <ul className="mt-2 grid gap-1.5">
          {d.items.map((item) => (
            <li key={item} className="grid grid-cols-[1.25rem_1fr] gap-x-2 text-[0.9375rem] leading-snug font-normal">
              <span aria-hidden="true" className="text-ink-muted">—</span>
              {item}
            </li>
          ))}
          <li className="grid grid-cols-[1.25rem_1fr] gap-x-2 pt-1 text-[0.9375rem]">
            <span aria-hidden="true" />
            <a href={feature.siteUrl} target="_blank" rel="noopener noreferrer" className="w-fit font-medium underline decoration-[0.5px] underline-offset-[0.3em] hover:decoration-transparent">
              See it live at {feature.site}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      )}
    </div>
  );
}
