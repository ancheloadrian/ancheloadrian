import { Fragment, createContext, useContext, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { contact, profile } from "../../content";
import { useTimeThere } from "../../ui/local-time";
import { CvButton } from "../../ui/shared";
import { SCENES, sceneSrc, type Companion, type LedgeKind } from "../companion";
import { cv, cvProject, cvProjects, cvText, degree, focus, roles, skillGroups, usedIn, whereUsed } from "../cv";
import { sectionOf, sections, type SectionId } from "../sections";
import type { Session } from "../session";
import { sound } from "../sound";
import { hud, onPage, toasts } from "../words";
import { YearsChart } from "./years-chart";

/* The seven sections of the CV, each with a layout of its own on the same sheet of drafting paper. */

/** What a section needs from the page around it: the way to other sections, and Thock. */
export type PageTools = { session: Session; companion: () => Companion | null };
export const Tools = createContext<PageTools | null>(null);
function useTools() {
  const tools = useContext(Tools);
  if (!tools) throw new Error("A section is drawn inside its panel (ui/panel.tsx)");
  return tools;
}

const vars = (v: Record<`--${string}`, string | number>) => v as CSSProperties;
/** Words that stay on one line. */
const Whole = ({ children }: { children: ReactNode }) => <span className="whitespace-nowrap">{children}</span>;

/** Thock under the key he came through. A picture of him; decoration only. */
const Scene = ({ id }: { id: SectionId }) => (
  <figure className="kb-scene" data-scene={id} aria-hidden="true">
    <img src={sceneSrc(id)} alt="" width={SCENES[id][0] / 2} height={SCENES[id][1] / 2} decoding="async" />
  </figure>
);
/** An invisible line that Thock can stand on. The styles put it on the edge of what it belongs to. */
const Ledge = ({ kind }: { kind: LedgeKind }) => <i className="kb-ledge" data-ledge={kind} aria-hidden="true" />;

const Points = ({ of }: { of: ReadonlyArray<string> }) => (
  <ul>
    {of.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ul>
);

/** To another section: its key and some words. */
function Go({ to, children }: { to: SectionId; children: ReactNode }) {
  const { session } = useTools(), s = sectionOf(to);
  return (
    <button type="button" className="kb-go" style={vars({ "--c": s.color })} onClick={() => session.open(to)}>
      <span className="kb-k" aria-hidden="true">{s.key}</span>
      {children}
    </button>
  );
}

/** At the foot of every section: the ones before and after it, in the order of the keys at the top. */
export function Pager({ id }: { id: SectionId }) {
  const i = sections.findIndex((s) => s.id === id), n = sections.length;
  const before = sections[(i + n - 1) % n], after = sections[(i + 1) % n];
  return (
    <nav className="kb-pager" aria-label={hud.foot}>
      <Ledge kind="line" />
      <Go to={before.id}>{onPage.previous(before.name)}</Go>
      <Go to={after.id}>{onPage.next(after.name)}</Go>
    </nav>
  );
}

/** Puts text on the clipboard and says so. */
function useCopy() {
  const { session, companion } = useTools();
  return async (e: MouseEvent<HTMLElement>, text: string, done: string = toasts.copied) => {
    const from = e.currentTarget;
    try {
      await navigator.clipboard.writeText(text);
      session.toast(done);
      companion()?.mail(from);
    } catch {
      session.toast(toasts.copyBlocked);
    }
  };
}

/* ---------------------------------------------------------------- About */
function About() {
  const w = onPage.about, now = roles[0], time = useTimeThere();
  const { session } = useTools();
  return (
    <div className="kb-about">
      <div className="kb-head">
        <Scene id="about" />
        <div>
          <h2>{cv.name}</h2>
          <p className="kb-lede">{cv.summary}</p>
          <div className="kb-go-row">
            <Go to="contact">{w.contact}</Go>
            <Go to="resume">{w.cv}</Go>
          </div>
        </div>
      </div>
      {/* the box in the corner of every technical drawing: who, where, what with */}
      <dl className="kb-plate">
        <div>
          <dt>{w.now(new Date().getFullYear())}</dt>
          <dd><b>{now.title}</b> <span>{now.org}, <Whole>{now.years}</Whole></span></dd>
        </div>
        <div>
          <dt>{w.place}</dt>
          <dd><b>{profile.location}</b> <span>{w.time(time)}</span></dd>
        </div>
        <div>
          <dt>{w.stack}</dt>
          <dd><b>{cv.coreStack.map((x) => <Fragment key={x}><Whole>{x}</Whole> </Fragment>)}</b></dd>
        </div>
        <div>
          <dt>{w.degree}</dt>
          <dd><b>{degree.degree}</b> <span>{degree.honours}, {degree.school}</span></dd>
        </div>
      </dl>
      <h3 className="kb-focus-title">{w.focus}</h3>
      {/* three wide keycaps: pressing one opens the project that shows it */}
      <div className="kb-focus">
        <Ledge kind="key" />
        {focus.map((f) => {
          const p = cvProject(f.project);
          return (
            <button key={f.title} type="button" className="kb-wide-key" onClick={() => session.open("projects", `proj-${p.id}`)}>
              <b>{f.title}</b> <span>{p.points[f.point].replace(/\.$/, "")}</span>{" "}
              <em>
                <i className="kb-k" aria-hidden="true">{sectionOf("projects").key}</i>
                {p.short}
              </em>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Experience */
function Experience() {
  const { session } = useTools();
  return (
    <div className="kb-experience">
      <div className="kb-head">
        <Scene id="experience" />
        <h2>{onPage.experience.title}</h2>
      </div>
      <YearsChart mark="work" />
      <ol className="kb-timeline">
        {roles.map((r) => (
          <li key={r.years}>
            <Ledge kind="node" />
            <div className="kb-when">{r.years}</div>
            <div className="kb-what">
              <h3>{r.title}</h3>
              <p className="kb-org">{r.org}</p>
              <Points of={r.points} />
              {r.project && (
                <button type="button" className="kb-mini" onClick={() => session.open("projects", `proj-${r.project?.id}`)}>
                  {r.project.label}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------- Projects */
function Projects() {
  const { session } = useTools(), [first, rest] = onPage.projects.title;
  return (
    <div className="kb-projects">
      <div className="kb-head">
        <Scene id="projects" />
        <div>
          <h2><Whole>{first}</Whole> {rest}</h2>
          <div className="kb-minis">
            {cvProjects.map((p) => (
              <button key={p.id} type="button" className="kb-mini" onClick={() => session.open("projects", `proj-${p.id}`)}>
                {p.short}
              </button>
            ))}
          </div>
        </div>
      </div>
      {cvProjects.map((p) => (
        <div key={p.id}>
          <Ledge kind="card" />
          <article className="kb-project" id={`proj-${p.id}`} aria-labelledby={`proj-${p.id}-title`}>
            <header>
              <div>
                <h3 id={`proj-${p.id}-title`}>{p.title}</h3>
                <p className="kb-kind">{p.kind}</p>
              </div>
              <p className="kb-during">{p.during}</p>
            </header>
            <div className="kb-inner">
              <Points of={p.points} />
              <ul className="kb-words">
                {p.keywords.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      ))}
      <div className="kb-go-row">
        <Go to="skills">{onPage.projects.next}</Go>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Skills */
function Skills() {
  const w = onPage.skills, { companion } = useTools();
  const [project, setProject] = useState<string | null>(null); // only this project's keycaps
  const [pressed, setPressed] = useState<string | null>(null);
  const all = skillGroups.flatMap((g) => g.skills);
  const skill = all.find((s) => s[0] === pressed);
  const chosen = project ? cvProject(project) : null;
  const lit = (s: ReadonlyArray<string>) => !chosen || usedIn(s).includes(chosen);
  const pick = (id: string | null) => { setProject(id); setPressed(null); sound.ui(); };
  return (
    <div className="kb-skills">
      <div className="kb-head">
        <Scene id="skills" />
        <div>
          <h2>{w.title}</h2>
          <p className="kb-soft">{w.intro}</p>
        </div>
      </div>
      <div className="kb-minis" role="group" aria-label={w.filter}>
        <button type="button" className="kb-mini" aria-pressed={!project} onClick={() => pick(null)}>{w.all}</button>
        {cvProjects.map((p) => (
          <button key={p.id} type="button" className="kb-mini" aria-pressed={project === p.id} onClick={() => pick(p.id)}>
            <b className="kb-letter" aria-hidden="true">{p.short[0]}</b>
            {p.short}
          </button>
        ))}
      </div>
      {skillGroups.map((g) => (
        <section key={g.name} className="kb-skill-group">
          <h3>{g.name}</h3>
          <div className="kb-caps">
            {g.skills.map((s) => (
              <button
                key={s[0]}
                type="button"
                className="kb-cap"
                data-dim={lit(s) ? undefined : ""}
                aria-pressed={pressed === s[0]}
                onClick={(e) => { setPressed(s[0]); sound.thock(0.5); companion()?.press(e.currentTarget); }}
              >
                {s[0]}
                <span className="kb-letters" aria-hidden="true">
                  {cvProjects.map((p) => (
                    <i key={p.id} data-on={usedIn(s).includes(p) ? "" : undefined}>{p.short[0]}</i>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="kb-readout">
        <span role="status">{skill ? whereUsed(skill) : chosen ? w.of(chosen.short, all.filter(lit).length, all.length) : w.idle}</span>
        <Ledge kind="bar" />
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Education */
function Education() {
  return (
    <div className="kb-education">
      <div className="kb-head">
        <Scene id="education" />
        <div className="kb-cert">
          <p className="kb-school">{degree.school}</p>
          <h2>{degree.degree}</h2>
          <p className="kb-honours">{degree.honours}</p>
          <p className="kb-span">{degree.years}</p>
        </div>
      </div>
      <h3 className="kb-chart-title">{onPage.education.chart}</h3>
      <YearsChart mark="study" />
      <div className="kb-go-row">
        <Go to="experience">{onPage.education.next}</Go>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Resume: the CV on one sheet */
function Resume() {
  const w = onPage.resume, c = onPage.contact, copy = useCopy();
  return (
    <div className="kb-resume">
      <div className="kb-head">
        <Scene id="resume" />
        <div className="kb-cv-actions">
          <CvButton className="kb-solid">{w.download}</CvButton>
          <button type="button" className="kb-mini" onClick={(e) => copy(e, cvText(), toasts.copiedCv)}>{w.copy}</button>
        </div>
      </div>
      <Ledge kind="sheet" />
      <article className="kb-sheet">
        <div className="kb-sheet-head">
          <div>
            <h2>{cv.name}</h2>
            <p>{cv.headline}</p>
          </div>
          <dl>
            {[[c.phone, contact.phoneDisplay], [c.email, contact.email], [c.address, cv.address], [c.linkedin, contact.linkedinLabel]].map(([k, v]) => (
              <div key={k}><dt>{k}</dt> <dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <h3>{w.summary}</h3>
        <p>{cv.summary}</p>
        <hr />
        <h3>{w.work}</h3>
        {roles.map((r) => (
          <div key={r.years}>
            <h4>{r.title} | {r.years}</h4>
            <p>{r.org}</p>
            <Points of={r.points} />
          </div>
        ))}
        <hr />
        <h3>{w.education}</h3>
        <h4>{degree.school} | {degree.years}</h4>
        <p>{degree.degree}, {degree.honours}</p>
        <hr />
        <h3>{w.projects}</h3>
        {cvProjects.map((p) => (
          <div key={p.id}>
            <h4>{p.title}</h4>
            <p>{p.kind}</p>
            <Points of={p.points} />
            <p><b>{w.keywords}</b> {p.keywords.join(", ")}</p>
          </div>
        ))}
      </article>
    </div>
  );
}

/* ---------------------------------------------------------------- Contact */
function Contact() {
  const w = onPage.contact, copy = useCopy();
  const copyButton = (text: string, what: string) => (
    <button type="button" className="kb-mini" onClick={(e) => copy(e, text)}>
      {w.copy}
      <span className="sr-only"> {what}</span>
    </button>
  );
  const linkedin = { href: contact.linkedinUrl, target: "_blank", rel: "noreferrer" };
  return (
    <div className="kb-contact">
      <div className="kb-head">
        <Scene id="contact" />
        <div>
          <h2>{w.title}</h2>
          <p className="kb-lede">{w.lede}</p>
        </div>
      </div>
      <dl className="kb-reach">
        <div>
          <dt>{w.email}</dt>
          <dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd>
          <dd className="kb-acts">{copyButton(contact.email, w.copyWhat.email)}</dd>
        </div>
        <div>
          <dt>{w.phone}</dt>
          <dd><a href={`tel:${contact.phoneTel}`}>{contact.phoneDisplay}</a></dd>
          <dd className="kb-acts">{copyButton(contact.phoneDisplay, w.copyWhat.phone)}</dd>
        </div>
        <div>
          <dt>{w.linkedin}</dt>
          <dd><a {...linkedin}>{contact.linkedinLabel}</a></dd>
          <dd className="kb-acts">
            <a className="kb-mini" {...linkedin}>{w.open}<span className="sr-only"> {w.linkedin}</span></a>
            {copyButton(contact.linkedinUrl, w.copyWhat.linkedin)}
          </dd>
        </div>
        <div>
          <dt>{w.place}</dt>
          <dd>{profile.location}</dd>
        </div>
      </dl>
      <div className="kb-go-row">
        <Go to="resume">{w.next}</Go>
      </div>
    </div>
  );
}

const PAGES: Record<SectionId, () => ReactNode> = { about: About, experience: Experience, projects: Projects, skills: Skills, education: Education, resume: Resume, contact: Contact };

export function SectionPage({ id }: { id: SectionId }) {
  const Page = PAGES[id];
  return (
    <>
      <Page />
      <Pager id={id} />
    </>
  );
}
