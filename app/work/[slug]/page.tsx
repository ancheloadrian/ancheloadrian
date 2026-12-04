import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { diagrams } from "../../_components/diagrams";
import FitBox from "../../_components/fit-box";
import { ArrowUpIcon, SectionLabel } from "../../_components/ui";
import { caseStudies, contact, profile, projects } from "../../_lib/content";

/** Case studies for the CV projects. Every statement is from the CV. */
export function generateStaticParams() {
  return Object.keys(caseStudies).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} · ${profile.fullName}`,
    description: project.problem,
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  const study = caseStudies[slug];
  if (!project || !study) notFound();
  const Diagram = diagrams[slug as keyof typeof diagrams];

  return (
    <>
      <header className="flex items-start justify-between gap-4 px-gutter pt-5">
        <Link href="/#work" className="type-label py-1 hover:opacity-60">
          ← {profile.fullName}
        </Link>
        <a href={`mailto:${contact.email}`} className="type-label py-1 hover:opacity-60">
          Contact
        </a>
      </header>

      <main className="px-gutter pb-gutter @container">
        <article aria-labelledby="case-title">
          <p className="type-label mt-[clamp(4rem,9vw,8rem)] text-ink-muted">
            Case study · {project.period}
          </p>
          <h1 id="case-title" className="type-display mt-3 text-[clamp(3.25rem,11cqw,10rem)] [--opsz:14]">
            {project.title}
          </h1>
          <p className="mt-4 text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] font-light text-ink-muted">
            {project.kind} · {study.role}
          </p>

          <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionLabel className="self-start md:pt-[0.55em]">Context</SectionLabel>
            <p className="type-lead max-w-[40rem]">{study.context}</p>
          </div>

          <div className="mt-[clamp(3rem,7vw,6rem)] overflow-hidden rounded-[clamp(1.5rem,4vw,4rem)] bg-mist p-[clamp(1.25rem,4vw,4rem)]">
            <div className="mx-auto max-w-[60rem] rounded-[1.25rem] bg-paper/70 p-[4%]">
              <FitBox width={900} height={560} label={project.preview.alt}>
                <Diagram />
              </FitBox>
            </div>
          </div>

          <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionLabel className="self-start md:pt-5">What I did</SectionLabel>
            <ul className="max-w-[44rem] border-t border-line">
              {study.did.map((item) => (
                <li key={item} className="border-b border-line py-4 text-[1.0625rem] leading-relaxed font-normal">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionLabel className="self-start md:pt-[0.55em]">Outcome</SectionLabel>
            <p className="type-lead max-w-[40rem]">{project.outcome}</p>
          </div>

          <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <SectionLabel className="self-start md:pt-1.5">Keywords</SectionLabel>
            <ul className="flex max-w-[44rem] flex-wrap gap-2" aria-label="Keywords">
              {study.keywords.map((k) => (
                <li key={k} className="rounded-full border border-line px-3 py-1 text-[0.875rem] font-normal text-ink-muted">
                  {k}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <nav aria-label="More" className="mt-[clamp(4rem,9vw,8rem)] flex flex-wrap items-center justify-between gap-4 rounded-[clamp(1.5rem,4vw,3rem)] bg-graphite px-[clamp(1.25rem,4vw,3rem)] py-8 text-paper on-dark">
          <Link href="/#work" className="text-[1.0625rem] font-normal underline decoration-paper/30 decoration-[0.5px] underline-offset-[0.3em] hover:decoration-paper">
            Back to selected work
          </Link>
          <a href={`mailto:${contact.email}`} className="rounded-full bg-lime px-4 py-2 text-[0.9375rem] font-medium text-ink">
            {contact.email}
          </a>
          <a href="#case-title" className="inline-flex items-center gap-2 text-[0.875rem] text-smoke hover:text-paper">
            Top <ArrowUpIcon className="size-3.5" />
          </a>
        </nav>
      </main>
    </>
  );
}
