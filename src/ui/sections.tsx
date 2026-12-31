import { useSyncExternalStore } from "react";
import { aboutParagraphs, contact, education, experience, profile, projectLabels, projects, skills, workIntro } from "../content";
import { openCase } from "./case-study";
import { Frame } from "./frame";
import { ArrowUpRight, BandHead, CopyButton, CvButton } from "./shared";

export function Work() {
  return (
    <section id="work" className="band" aria-labelledby="work-title">
      <BandHead id="work-title" title="Selected work" intro={workIntro} />
      {projects.map((p, i) => (
        <article key={p.slug} className={`project ${i % 2 ? "flip" : ""}`} aria-labelledby={`p-${p.slug}`}>
          <Frame p={p} />
          <div>
            <p className="project-meta">
              {p.kind}&nbsp;· <span className="whitespace-nowrap">{p.period}</span>
            </p>
            <h3 id={`p-${p.slug}`} className="display">{p.title}</h3>
            <dl>
              <div>
                <dt>{projectLabels.brief}</dt>
                <dd>{p.brief}</dd>
              </div>
              <div>
                <dt>{projectLabels.contribution}</dt>
                <dd>{p.contribution}</dd>
              </div>
              <div>
                <dt>{projectLabels.outcome}</dt>
                <dd>{p.outcome}</dd>
              </div>
            </dl>
            <ul className="chips" aria-label="Stack">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <div className="links">
              {p.links.map((l, k) => (
                <a key={l.href} className={`btn ${k === 0 ? "primary" : ""}`} href={l.href} onClick={l.caseStudy ? openCase : undefined} {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                  {l.label}
                  {/* three of these say the same words: the name tells them apart in a list of links */}
                  {l.caseStudy && <span className="sr-only">, {p.title}</span>}
                  {l.external ? <ArrowUpRight /> : null}
                </a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

/** The time where Adrian is, written "9.41 am". The page is prerendered, so the server leaves the
    time out and the browser fills it in, then keeps it to the minute. */
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: profile.timeZone, hour: "numeric", minute: "2-digit", hour12: true });
const timeThere = () => clock.format(new Date()).replace(":", ".");
const everyFewSeconds = (tick: () => void) => {
  const id = window.setInterval(tick, 5000);
  return () => window.clearInterval(id);
};
function LocalTime() {
  const time = useSyncExternalStore(everyFewSeconds, timeThere, () => "");
  return <span>{time ? `${time} now, ${profile.utcOffset}` : profile.utcOffset}</span>;
}

/** Keeps a paragraph's last two words on one line. text-wrap: pretty does it elsewhere, but not
    in a paragraph with a highlight in it. */
const tied = (text: string) => text.replace(/ (\S+)$/, "\u00a0$1");

export function About() {
  return (
    <>
      <section id="about" className="band" aria-labelledby="about-title">
        <BandHead id="about-title" title="About" />
        <div className="about">
          <div className="about-text">
            {aboutParagraphs.map((para, i) => (
              <p key={i}>{para.map((part, k) => (part.mark ? <mark key={k}>{part.text}</mark> : tied(part.text)))}</p>
            ))}
          </div>
          <div className="about-side">
            <div className="fact">
              <h3>Education</h3>
              <b>{education.degree}</b>
              <span>{education.honours}</span>
              <span>
                {education.school}, <span className="whitespace-nowrap">{education.start} to {education.end}</span>
              </span>
            </div>
            <div className="fact">
              <h3>Based in</h3>
              <b>{profile.location}</b>
              <LocalTime />
            </div>
          </div>
          {/* beside the text where there is room for it, under both columns where there isn't */}
          <div className="skills">
            {skills.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul className="chips">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="experience" className="band" aria-labelledby="exp-title">
        <BandHead id="exp-title" title="Experience" />
        <ol className="roles">
          {experience.map((r) => (
            <li key={`${r.title}-${r.start}`}>
              <span className="when">
                {r.start} to {r.end}
              </span>
              <div>
                <h3>{r.title}</h3>
                <div className="org">
                  {r.org}
                  {r.client ? ` · ${r.client}` : ""}
                </div>
              </div>
              <div className="what">
                <p>{r.summary}</p>
                <ul>
                  {r.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

export function Contact() {
  return (
    <section id="contact" className="band contact" aria-labelledby="contact-title">
      <BandHead id="contact-title" className="contact-title" title={<>Let’s build <br />something.</>} intro={contact.intro} />
      <div className="contact-grid">
        <div className="cbox lime">
          <h3>Email</h3>
          <a className="v" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <div className="row">
            <a className="btn solid" href={`mailto:${contact.email}`}>
              Write to me
            </a>
            <CopyButton text={contact.email} label="email address" />
          </div>
        </div>
        <div className="cbox">
          <h3>Phone</h3>
          <a className="v" href={`tel:${contact.phoneTel}`}>
            {contact.phoneDisplay}
          </a>
          <div className="row">
            <a className="btn" href={`tel:${contact.phoneTel}`}>
              Call
            </a>
            <CopyButton text={contact.phoneTel} label="phone number" />
          </div>
        </div>
        <div className="cbox">
          <h3>LinkedIn</h3>
          <span className="v">{contact.linkedinLabel}</span>
          <div className="row">
            <a className="btn" href={contact.linkedinUrl} target="_blank" rel="noreferrer">
              Open profile
              <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="cbox">
          <h3>CV</h3>
          <span className="v">Two pages, PDF</span>
          <div className="row"><CvButton className="btn primary" /></div>
        </div>
      </div>
    </section>
  );
}
