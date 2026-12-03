import { projects, type Project } from "../_lib/content";
import { diagrams } from "./diagrams";
import FitBox from "./fit-box";
import FitScreen from "./fit-screen";
import { ArrowUpRightIcon, cx, SectionLabel } from "./ui";

/**
 * Selected work: large pale frames alternating left and right, each with a
 * compact caption on the open side. The first frame picks up the laptop's
 * finished screen, so the walkthrough runs straight into the project.
 */
export default function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative pt-[clamp(5rem,10vw,9rem)]">
      <div className="px-gutter">
        <SectionLabel id="work-title">Selected work</SectionLabel>
      </div>
      <ol className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-[clamp(5rem,11vw,10rem)]">
        {projects.map((project, index) => (
          <ProjectRow key={project.slug} project={project} index={index} />
        ))}
      </ol>
    </section>
  );
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const right = index % 2 === 0;
  const primary = project.links[0];
  const Diagram = project.preview.type === "diagram" ? diagrams[project.slug as keyof typeof diagrams] : null;

  return (
    <li className="px-gutter">
      <article
        aria-labelledby={`project-${project.slug}`}
        className={cx("grid items-end gap-6 md:gap-[clamp(1.5rem,3vw,3rem)]", right ? "md:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]" : "md:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]")}
      >
        {/* Frame */}
        <div className={cx("relative", right ? "md:order-2" : "md:order-1")}>
          <div
            className={cx(
              "relative overflow-hidden rounded-[clamp(1.5rem,4vw,4rem)] bg-mist",
              right ? "pt-[6%] pr-0 pb-0 pl-[7%]" : "pt-[6%] pr-[7%] pb-0 pl-0",
            )}
          >
            {project.preview.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={project.preview.image} alt={project.preview.alt} className={cx("block w-full", right ? "rounded-tl-[1rem]" : "rounded-tr-[1rem]")} />
            ) : project.preview.type === "screen" ? (
              <FitScreen
                chapter={3}
                step={3}
                label={project.preview.alt}
                className={cx("translate-y-px", right ? "rounded-tr-none rounded-b-none" : "rounded-tl-none rounded-b-none")}
              />
            ) : Diagram ? (
              <div className={cx("bg-paper/70 p-[5%]", right ? "rounded-tl-[1.25rem]" : "rounded-tr-[1.25rem]")}>
                <FitBox width={900} height={560} label={project.preview.alt}>
                  <Diagram />
                </FitBox>
              </div>
            ) : null}
          </div>
          {/* "View more" disc on the frame's edge, as in the reference. */}
          <a
            href={primary.href}
            {...(primary.external && { target: "_blank", rel: "noopener noreferrer" })}
            className={cx(
              "group absolute -top-[clamp(2rem,3vw,3rem)] hidden size-[clamp(5.5rem,7vw,7rem)] place-items-center rounded-full bg-paper text-center shadow-[0_10px_30px_-18px_rgba(34,34,32,0.5)] transition-transform duration-500 hover:scale-105 md:grid",
              right ? "right-[clamp(2rem,5vw,5rem)]" : "left-[clamp(2rem,5vw,5rem)]",
            )}
          >
            <span className="type-label flex items-center gap-1 text-[0.625rem] leading-tight">
              {primary.external ? "Visit" : "View"}{" "}
              <br />
              {primary.external ? "site" : "more"}
              <ArrowUpRightIcon className="size-3" />
            </span>
            <span className="sr-only">
              : {project.title}
              {primary.external && " (opens in a new tab)"}
            </span>
          </a>
        </div>

        {/* Caption */}
        <div className={cx("md:pb-[clamp(0.5rem,2vw,2rem)]", right ? "md:order-1" : "md:order-2 md:text-right")}>
          <p className={cx("type-label flex items-center gap-3 text-ink-muted", !right && "md:justify-end")}>
            <span className="font-mono text-[0.6875rem] tracking-normal">0{index + 1}</span>
            <span>{project.period}</span>
          </p>
          <h3 id={`project-${project.slug}`} className="mt-2 text-[clamp(1.75rem,1.3rem+1.4vw,2.75rem)] leading-[1.05] font-light tracking-[-0.015em]">
            {project.title}
          </h3>
          <p className="mt-1 text-[0.9375rem] font-normal text-ink-muted">{project.kind}</p>
          <dl className="mt-5 grid gap-3 text-[0.9375rem] leading-relaxed font-normal">
            <div>
              <dt className="type-label text-ink-muted">Problem</dt>
              <dd className="mt-0.5">{project.problem}</dd>
            </div>
            <div>
              <dt className="type-label text-ink-muted">My part</dt>
              <dd className="mt-0.5">{project.contribution}</dd>
            </div>
            <div>
              <dt className="type-label text-ink-muted">Outcome</dt>
              <dd className="mt-0.5">{project.outcome}</dd>
            </div>
          </dl>
          <ul className={cx("mt-4 flex flex-wrap gap-1.5", !right && "md:justify-end")} aria-label="Stack">
            {project.stack.map((s) => (
              <li key={s} className="rounded-full border border-line px-2.5 py-0.5 text-[0.75rem] font-normal text-ink-muted">
                {s}
              </li>
            ))}
          </ul>
          <ul className={cx("mt-5 flex flex-wrap gap-x-5 gap-y-2", !right && "md:justify-end")}>
            {project.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}
                  className="group inline-flex items-center gap-1.5 text-[0.9375rem] font-medium underline decoration-[0.5px] underline-offset-[0.3em] hover:decoration-transparent"
                >
                  {link.label}
                  {link.external && <span className="sr-only"> (opens in a new tab)</span>}
                  <ArrowUpRightIcon className={cx("size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5", !link.external && link.href.startsWith("#") && "rotate-[-45deg]")} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </li>
  );
}
