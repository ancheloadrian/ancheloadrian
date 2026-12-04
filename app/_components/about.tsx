import { aboutParagraphs, contact, education, experience, skills } from "../_lib/content";
import { cx, DownloadIcon, SectionLabel, SparkleIcon } from "./ui";

/**
 * About: the introduction in a narrow offset column (as in the reference),
 * then a scannable list of roles, education and skills, and the CV.
 */
export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-gutter pt-[clamp(6rem,12vw,11rem)]">
      <SparkleIcon className="absolute top-[clamp(3rem,7vw,6rem)] left-[38%] size-3 text-mist-deep" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
        <SectionLabel id="about-title" className="self-start md:pt-[0.6em] md:text-[0.75rem]">
          About
        </SectionLabel>
        <div className="max-w-[42rem] space-y-7">
          {aboutParagraphs.map((paragraph, i) => (
            <p key={i} className="type-lead text-pretty">
              {paragraph.map((part, j) => (
                <span key={j} className={cx(part.soft && "text-ink-soft")}>
                  {j > 0 && " "}
                  {part.text}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-[clamp(4rem,9vw,8rem)] grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
        <h3 className="type-label text-ink-muted md:pt-6">Experience</h3>
        <div>
          <ol className="border-t border-line">
            {experience.map((role) => (
              <li key={`${role.title}-${role.start}`} className="grid gap-x-6 gap-y-1 border-b border-line py-6 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                <p className="font-mono text-[0.75rem] leading-[1.9] text-ink-muted">
                  <time>{role.start}</time> – {role.end === "Present" ? "present" : <time>{role.end}</time>}
                </p>
                <div>
                  <h4 className="text-[1.375rem] leading-snug font-light">{role.title}</h4>
                  <p className="text-[0.9375rem] font-normal text-ink-muted">
                    {role.org}
                    {role.client && <> · {role.client}</>}
                  </p>
                  <p className="mt-2 max-w-[36rem] text-[0.9375rem] leading-relaxed font-normal">{role.summary}</p>
                </div>
              </li>
            ))}
            <li className="grid gap-x-6 gap-y-1 border-b border-line py-6 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <p className="font-mono text-[0.75rem] leading-[1.9] text-ink-muted">
                <time>{education.start}</time> – <time>{education.end}</time>
              </p>
              <div>
                <h4 className="text-[1.375rem] leading-snug font-light">{education.degree}</h4>
                <p className="text-[0.9375rem] font-normal text-ink-muted">
                  {education.school} · {education.honours}
                </p>
              </div>
            </li>
          </ol>

          <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {skills.map((group) => (
              <div key={group.group}>
                <h4 className="type-label text-ink-muted">{group.group}</h4>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed font-normal">{group.items.join(" · ")}</p>
              </div>
            ))}
          </div>

          <a
            href={contact.cvUrl}
            download={contact.cvDownloadName}
            className="group mt-12 inline-flex items-center gap-4 border-b border-ink pb-2 text-[1.0625rem] font-normal transition-[gap] duration-300 hover:gap-5"
          >
            Download my CV
            <span className="font-mono text-[0.75rem] text-ink-muted">PDF · 2 pages</span>
            <DownloadIcon className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
