import { caseStudies, contact, education, experience, profile, type Role } from "../content";

/* The CV line by line, as it is printed in public/cv.pdf: what the keyboard page shows. The main page
   tells the same facts in the first person (src/content.ts). Names, dates, keywords and contact details
   come from there, so they are typed once; the sentences below are the CV's own. When the CV changes,
   change both files. */

const years = (x: { start: string; end: string }) => `${x.start} to ${x.end}`;

export type CvRole = {
  title: string;
  start: number;
  /** null: still going. */
  end: number | null;
  years: string;
  org: string;
  points: ReadonlyArray<string>;
  /** The project this role's work went into, and the words on the button that leads there. */
  project?: { id: string; label: string };
};

const role = (r: Role, points: ReadonlyArray<string>, project?: CvRole["project"]): CvRole => ({
  title: r.title,
  start: Number(r.start),
  end: r.end === "present" ? null : Number(r.end),
  years: years(r),
  org: r.client ? `${r.org} · ${r.client}` : r.org,
  points,
  project,
});

export const roles: ReadonlyArray<CvRole> = [
  role(
    experience[0],
    [
      "Owned end-to-end backend feature delivery, translating complex business requirements into scalable solutions and driving work from design through production.",
      "Contributed to architectural decisions across application design, integration patterns, data access, and service boundaries, balancing maintainability, performance, and delivery requirements.",
      "Collaborated closely with stakeholders and cross-functional teams to clarify requirements, identify technical risks, and deliver reliable solutions within project timelines.",
      "Provided technical guidance through code reviews, refactoring, and engineering discussions, promoting consistent development practices and maintainable code.",
      "Improved development and release processes through automation, CI/CD practices, and proactive identification of performance, reliability, and maintainability issues.",
    ],
    { id: "herth-buss", label: "See the Herth+Buss project" },
  ),
  role(
    experience[1],
    [
      "Developed and maintained production-grade full-stack business applications using .NET and MS SQL Server",
      "Implemented complex workflows and enhancements for client-facing and internal enterprise systems",
      "Supported production releases and resolved issues to ensure system stability and reliability",
      "Collaborated closely with QA and product teams within an agile development process",
    ],
    { id: "vouch-sales", label: "See the Vouch Sales and Brainsafe projects" },
  ),
  role(experience[2], [
    "Contributed to HR and research consent applications, implementing features and fixing defects across multiple modules",
    "Extended role-based access control with user-based authorization",
    "Worked closely with developers, QA, and stakeholders to clarify requirements, break down features, identify technical risks, and coordinate end-to-end delivery.",
  ]),
];

export const degree = {
  ...education,
  start: Number(education.start),
  end: Number(education.end),
  years: years(education),
} as const;

export type CvProject = {
  /** The same id as its case study on the main page. */
  id: string;
  title: string;
  /** What everybody calls it: on buttons, and its first letter on the skill keycaps. */
  short: string;
  kind: string;
  during: string;
  points: ReadonlyArray<string>;
  keywords: ReadonlyArray<string>;
};

const during = (r: CvRole) => `${r.title}, ${r.years}`;

export const cvProjects: ReadonlyArray<CvProject> = [
  {
    id: "herth-buss",
    title: "HerthundBuss (Herth+Buss)",
    short: "Herth+Buss",
    kind: "E-commerce Platform (Aftermarket Parts)",
    during: during(roles[0]),
    points: [
      "Led end-to-end backend development of a .NET 8 modular monolith for an automotive aftermarket e-commerce platform.",
      "Designed and implemented user migration and account management workflows, including isolated customer data storage, validated bulk imports, and rollback capabilities.",
      "Integrated Microsoft Entra ID (Azure AD) for administrator single sign-on (SSO), role-based access control, and audit logging.",
      "Established project repositories, Git branching strategies, and development standards from project inception.",
      "Designed and provisioned Azure App Service and SQL Server infrastructure to support backend hosting and data storage.",
      "Integrated SAP ERP SOAP services for pricing, inventory, and order processing, alongside external REST APIs for product data synchronization.",
      "Implemented background processing jobs to automate synchronization and maintain data consistency across integrated systems.",
      "Used Claude Code and Codex to support development, debugging, and code review.",
    ],
    keywords: caseStudies["herth-buss"].keywords,
  },
  {
    id: "vouch-sales",
    title: "Vouch Sales",
    short: "Vouch Sales",
    kind: "Referral-Based Sales Platform",
    during: during(roles[1]),
    points: [
      "Worked on the development of a referral-driven sales platform enabling users to create and share proposals that generate qualified leads",
      "Built a custom in-app proposal builder from scratch as part of the core product workflow",
      "Implemented server-side rendering (SSR) for public routes to improve performance and SEO",
      "Supported early-stage deployments and collaborated closely with testing clients to refine functionality",
    ],
    keywords: caseStudies["vouch-sales"].keywords,
  },
  {
    id: "brainsafe",
    title: "Brainsafe",
    short: "Brainsafe",
    kind: "Web & Mobile Application (Healthcare)",
    during: during(roles[1]),
    points: [
      "Contributed to the development of a production-grade web and mobile application supporting athletes in concussion recovery",
      "Built and maintained the backend using .NET and the web interface using React as the sole full-stack developer within a five-person team",
      "Managed release deployments and supported live production environments",
      "Optimized API and database operations to reduce response times and improve scalability for a production application available on iOS and Android.",
    ],
    keywords: caseStudies.brainsafe.keywords,
  },
];

export const cvProject = (id: string): CvProject => cvProjects.find((p) => p.id === id) ?? cvProjects[0];

export const cv = {
  name: profile.fullName,
  /** The line under the name on the CV itself. (The summary and the current role say Senior.) */
  headline: "Software Engineer",
  address: contact.location,
  summary:
    "Senior Software Engineer with experience building enterprise business applications with C#, .NET, and MS SQL Server. Experienced in modular system design, ERP integrations, and backend development, with a strong focus on performance, reliability, and maintainable code.",
  coreStack: ["C#, .NET,", "MS SQL Server"],
} as const;

/** What the summary says he is experienced in, each with the project point that shows it. */
export const focus: ReadonlyArray<{ title: string; project: string; point: number }> = [
  { title: "Modular system design", project: "herth-buss", point: 0 },
  { title: "ERP integrations", project: "herth-buss", point: 5 },
  { title: "Backend development", project: "brainsafe", point: 1 },
];

/** The projects' own keyword lists, sorted into groups: nothing added, nothing left out. An entry can
    name other keywords that count as the same skill. */
export const skillGroups: ReadonlyArray<{ name: string; skills: ReadonlyArray<readonly [string, ...string[]]> }> = [
  { name: "Languages and frameworks", skills: [["C#"], [".NET", ".NET 8"], ["ASP.NET Core"], ["Minimal API"], ["React"], ["Next.js"]] },
  { name: "Cloud and data", skills: [["Azure"], ["Azure App Service"], ["Azure Functions"], ["SQL Server"]] },
  { name: "Identity and access", skills: [["Microsoft Entra ID"], ["Azure AD"], ["SSO"], ["RBAC"]] },
  { name: "Integration", skills: [["SAP integration"], ["SOAP"], ["REST APIs"], ["Background jobs"], ["User migration"]] },
  {
    name: "Architecture and delivery",
    skills: [["Modular monolith"], ["SSR"], ["CI/CD"], ["Git"], ["Performance optimization"], ["Production systems"], ["Business workflows"], ["Agile development"]],
  },
  { name: "AI-assisted development", skills: [["AI-assisted development"], ["Claude Code"], ["Codex"]] },
];

/** The projects that name a skill, in the CV's order. */
export const usedIn = (skill: ReadonlyArray<string>) => cvProjects.filter((p) => p.keywords.some((k) => skill.includes(k)));

/** ".NET, listed on Herth+Buss (as .NET 8), Vouch Sales (as .NET 8) and Brainsafe." */
export function whereUsed(skill: ReadonlyArray<string>) {
  const names = usedIn(skill).map((p) => {
    const as = p.keywords.find((k) => skill.includes(k));
    return p.short + (as && as !== skill[0] ? ` (as ${as})` : "");
  });
  const last = names.pop();
  return `${skill[0]}, listed on ${names.length ? `${names.join(", ")} and ` : ""}${last}.`;
}

/** The whole CV as plain text, for the clipboard. */
export function cvText() {
  const list = (points: ReadonlyArray<string>) => points.map((p) => `• ${p}`);
  return [
    cv.name.toUpperCase(),
    cv.headline,
    "",
    `Phone ${contact.phoneDisplay}`,
    `Email ${contact.email}`,
    `Address ${cv.address}`,
    `LinkedIn ${contact.linkedinUrl}`,
    "",
    "PROFILE SUMMARY",
    cv.summary,
    "",
    "WORK EXPERIENCE",
    ...roles.flatMap((r) => [`${r.title} | ${r.years}`, r.org, ...list(r.points), ""]),
    "EDUCATION",
    `${degree.school} | ${degree.years}`,
    `${degree.degree}, ${degree.honours}`,
    "",
    "PROJECTS",
    ...cvProjects.flatMap((p) => [p.title, p.kind, ...list(p.points), `Keywords ${p.keywords.join(", ")}`, ""]),
  ]
    .join("\n")
    .trimEnd();
}
