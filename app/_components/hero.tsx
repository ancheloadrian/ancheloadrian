import { heroStatement, profile } from "../_lib/content";
import { portrait } from "../_lib/scene-config";
import { ArrowDownIcon, cx } from "./ui";

/**
 * Opening portrait. The headline and the stepped mist panel are plain HTML and
 * CSS, so the composition is in place before any script or 3D asset loads.
 * The panel doubles as the static portrait (reduced motion, no WebGL); in the
 * live mode the 3D scene takes over the same shape and carries it down the page.
 *
 * Geometry: the headline is sized from the container width (see .hero-title),
 * so the panel can be placed in the same units. On wide screens the panel
 * steps up beside "ADRIAN." with its lower part running under the name.
 */
export default function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      data-scene-beat="hero"
      className="hero relative flex min-h-svh flex-col @container"
    >
      <div className="relative z-10 px-gutter pt-[var(--hero-pt)]">
        <h1 id="hero-title" className="hero-title type-display" data-hero-title>
          <span className="block md:whitespace-nowrap">
            <span className="block whitespace-nowrap md:inline">Hey, I<span className="type-apostrophe">’</span>m</span>{" "}
            <span className="block whitespace-nowrap md:inline">{profile.firstName}</span>
          </span>{" "}
          <span className="block w-fit whitespace-nowrap" data-hero-line2>
            {profile.lastName}.
          </span>
        </h1>
      </div>

      {/* Statement and the direct route to the work. On wide screens it sits on
          the panel's lower step; on phones it follows the name. */}
      <div className="hero-intro relative z-30 mt-6 grid max-w-[34rem] gap-5 px-gutter md:absolute md:bottom-[calc(var(--spacing-gutter)+clamp(1.5rem,3cqw,3rem))] md:left-[calc(var(--spacing-gutter)+clamp(1.5rem,3cqw,3rem))] md:mt-0 md:max-w-[min(26rem,30cqw)] md:px-0">
        <p className="text-[1.0625rem] leading-relaxed font-normal text-pretty md:text-lg md:font-light">
          {heroStatement}
        </p>
        <a
          href="#work"
          className="group type-label inline-flex w-fit items-center gap-3 rounded-full bg-ink py-3 pr-3 pl-5 text-paper transition-colors duration-300 hover:bg-graphite"
        >
          View selected work
          <span className="grid size-7 place-items-center rounded-full bg-lime text-ink transition-transform duration-300 group-hover:translate-y-0.5">
            <ArrowDownIcon className="h-3.5 w-2.5" />
          </span>
        </a>
      </div>

      <HeroPanel />
    </section>
  );
}

/**
 * The pale portrait area. Two rounded parts and a fillet make the stepped
 * shape; the scene reads their boxes (data-hero-panel-*) to start from exactly
 * the same outline.
 */
function HeroPanel() {
  return (
    <div
      data-hero-panel
      className={cx(
        "hero-panel relative mx-gutter mt-6 mb-gutter min-h-[max(19rem,44svh)] flex-1",
        "md:absolute md:inset-x-gutter md:bottom-gutter md:m-0 md:min-h-0",
        "md:top-[var(--panel-top)]",
      )}
    >
      {/* Hidden once the live scene has painted the same shape on top. */}
      <div className="hide-when-ready absolute inset-0">
        {/* Part B: the full-width lower step (the whole panel on phones). */}
        <div
          data-hero-panel-lower
          className="absolute inset-x-0 top-0 bottom-0 rounded-[var(--panel-r)] bg-mist md:top-[var(--notch-h)] md:rounded-tl-[var(--panel-step-r)] md:rounded-tr-none"
        />
        {/* Part A: the raised part beside the name. */}
        <div
          data-hero-panel-upper
          className="absolute top-0 right-0 bottom-0 left-[var(--notch-w)] hidden rounded-[var(--panel-r)] rounded-b-none bg-mist md:block"
        />
        {/* Inner fillet where the lower step meets the raised part. */}
        <div
          aria-hidden="true"
          className="absolute hidden size-[var(--panel-fillet)] md:block"
          style={{
            left: "calc(var(--notch-w) - var(--panel-fillet))",
            top: "calc(var(--notch-h) - var(--panel-fillet))",
            background:
              "radial-gradient(circle at 0 0, transparent calc(var(--panel-fillet) - 0.5px), var(--color-mist) var(--panel-fillet))",
          }}
        />

        {/* Static portrait, rendered from the same model and camera as the
            live scene's first frame. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[var(--panel-r)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portrait.poster}
            alt={portrait.alt}
            width={portrait.posterWidth}
            height={portrait.posterHeight}
            fetchPriority="high"
            decoding="async"
            className="absolute bottom-0 h-full w-auto max-w-none -translate-x-1/2 select-none"
            style={{
              left: "calc(var(--notch-w, 0px) + (100% - var(--notch-w, 0px)) / 2)",
              aspectRatio: `${portrait.posterWidth} / ${portrait.posterHeight}`,
            }}
          />
        </div>
      </div>

      {/* "Scroll" badge cut into the corner, as in the reference. */}
      <a
        href="#process"
        data-hero-scroll-badge
        className="absolute -right-px -bottom-px z-30 hidden size-[clamp(5.5rem,8cqw,7.5rem)] place-items-center rounded-tl-full bg-paper pt-4 pl-4 transition-opacity duration-300 md:grid"
      >
        <span className="type-label flex items-center gap-2 text-[0.625rem] text-ink-muted">
          <span className="text-right leading-tight">
            Scroll
            <br />
            more
          </span>
          <ArrowDownIcon className="h-5 w-3" />
        </span>
      </a>
    </div>
  );
}
