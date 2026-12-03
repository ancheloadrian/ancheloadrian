/**
 * Everything the page says lives here. The CV (public/cv) is the source of
 * truth for roles, dates, employers, skills and contact details; the Royal
 * Crown Bearings copy comes from that project's own repository and live site.
 *
 * Change a word here and every section that uses it updates.
 */

export const profile = {
  firstName: "Anchelo",
  lastName: "Adrian",
  /** As it appears in the headline. */
  fullName: "Anchelo Adrian",
  initials: "AA",
  role: "Senior Software Engineer",
  employer: "Ascentic",
  location: "Colombo, Sri Lanka",
} as const;

export const contact = {
  email: "ancheloadrian5@gmail.com",
  /** Formatted exactly as on the CV. */
  phoneDisplay: "+94 (76) 62 52 770",
  phoneTel: "+94766252770",
  linkedinUrl: "https://www.linkedin.com/in/ancheloadrian",
  linkedinLabel: "linkedin.com/in/ancheloadrian",
  location: "Colombo, Sri Lanka",
  /** The CV download. Replace the file in public/cv to update it. */
  cvUrl: "/cv/anchelo-adrian-cv.pdf",
  cvDownloadName: "Anchelo-Adrian-CV.pdf",
} as const;

export const site = {
  title: "Anchelo Adrian · Senior Software Engineer",
  description:
    "Anchelo Adrian is a senior software engineer in Colombo who builds enterprise business applications with C#, .NET and SQL Server.",
} as const;

/** Compact anchor navigation, shown as a two-by-two grid like the reference. */
export const navLinks = [
  { href: "#top", label: "Home" },
  { href: "#process", label: "Process" },
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
] as const;

/** The one CV line in the hero that says what I build. */
export const heroStatement =
  "I build enterprise business applications with C#, .NET and SQL Server, with a strong focus on performance, reliability and maintainable code.";

/**
 * About: a narrow offset column, as in the reference. Parts marked `soft`
 * are set in the lighter ink for rhythm; they are still part of the sentence.
 */
export const aboutParagraphs: ReadonlyArray<
  ReadonlyArray<{ text: string; soft?: boolean }>
> = [
  [
    { text: "I’m a senior software engineer at Ascentic in Colombo. I own" },
    { text: "backend features", soft: true },
    { text: "from the first conversation about requirements to the release that puts them in" },
    { text: "production.", soft: true },
  ],
  [
    { text: "Most of my work is C#, .NET and SQL Server:" },
    { text: "modular systems,", soft: true },
    { text: "ERP integrations and the code reviews, refactoring and CI/CD that keep a codebase" },
    { text: "easy to change.", soft: true },
  ],
];

export type Role = {
  title: string;
  org: string;
  client?: string;
  start: string;
  end: string;
  summary: string;
};

export const experience: ReadonlyArray<Role> = [
  {
    title: "Senior Software Engineer",
    org: "Ascentic",
    client: "Herth+Buss",
    start: "2025",
    end: "Present",
    summary:
      "I own backend feature delivery from design through production, and contribute to architecture, code reviews and release automation.",
  },
  {
    title: "Software Engineer",
    org: "Ascentic",
    client: "Brainsafe & Vouch",
    start: "2023",
    end: "2025",
    summary:
      "I built and maintained production full-stack business applications on .NET and SQL Server, and supported their releases.",
  },
  {
    title: "Internship",
    org: "Ascentic",
    start: "2021",
    end: "2022",
    summary:
      "I added features and fixed defects in HR and research consent applications, and extended role-based access control with user-based authorization.",
  },
];

export const education = {
  degree: "BSc in Computer Science",
  honours: "First Class Honours",
  school: "University of Westminster",
  start: "2020",
  end: "2023",
} as const;

/** The keyword lists from the three CV projects, grouped and nothing added. */
export const skills: ReadonlyArray<{ group: string; items: ReadonlyArray<string> }> = [
  {
    group: "Backend",
    items: [".NET 8", "C#", "ASP.NET Core", "Minimal API", "REST APIs", "SOAP", "Background jobs", "Modular monolith"],
  },
  { group: "Data & cloud", items: ["SQL Server", "Azure App Service", "Azure Functions", "Azure"] },
  { group: "Identity", items: ["Microsoft Entra ID (Azure AD)", "SSO", "RBAC"] },
  { group: "Integration", items: ["SAP integration", "User migration", "Business workflows"] },
  { group: "Frontend", items: ["React", "Next.js", "SSR"] },
  {
    group: "Practice",
    items: ["Git", "CI/CD", "Agile development", "Performance optimization", "Production systems", "AI-assisted development (Claude Code, Codex)"],
  },
];

export type ProjectLink = { label: string; href: string; external?: boolean };

export type Project = {
  slug: string;
  title: string;
  kind: string;
  period: string;
  problem: string;
  contribution: string;
  outcome: string;
  stack: ReadonlyArray<string>;
  links: ReadonlyArray<ProjectLink>;
  /**
   * What the preview frame shows. `screen` reuses the laptop's finished
   * screen; `diagram` draws a labelled schematic. Add `image` (a path in
   * /public) to show a real screenshot instead.
   */
  preview: { type: "screen" | "diagram"; image?: string; alt: string };
};

export const projects: ReadonlyArray<Project> = [
  {
    slug: "royal-crown-bearings",
    title: "Royal Crown Bearings",
    kind: "Catalogue and enquiry site",
    period: "2026",
    problem:
      "A Sri Lankan supplier of bearings, V-belts and oil seals needed its catalogue online, and a simple way for buyers to ask about several parts in one go.",
    contribution:
      "I designed and built the site: a Supabase catalogue generated as static pages, part search, the enquiry list and its submission, an admin console and push alerts for new enquiries.",
    outcome:
      "Live at royalcrownbearings.lk with 18 product categories. Every enquiry arrives as a push notification.",
    stack: ["Astro", "Tailwind CSS", "Supabase", "Cloudflare Pages"],
    links: [
      { label: "Visit the live site", href: "https://royalcrownbearings.lk", external: true },
      { label: "Replay the walkthrough", href: "#process" },
    ],
    preview: {
      type: "screen",
      alt: "Demo recreation of a Royal Crown Bearings product page with one bearing added to the enquiry list.",
    },
  },
  {
    slug: "herth-buss",
    title: "Herth+Buss",
    kind: "E-commerce platform for aftermarket parts",
    period: "2025 – present",
    problem:
      "An automotive aftermarket store whose pricing, inventory and orders live in SAP, with existing customers to migrate and administrators who need single sign-on.",
    contribution:
      "I lead end-to-end backend development of a .NET 8 modular monolith: user migration, Entra ID sign-in with role-based access and audit logging, SAP and REST integrations, background sync jobs and the Azure setup.",
    outcome:
      "Pricing, inventory and order processing run through the SAP integration, and background jobs keep product data consistent across systems.",
    stack: [".NET 8", "C#", "ASP.NET Core", "SQL Server", "Azure App Service", "Entra ID", "SAP (SOAP)"],
    links: [{ label: "Read the case study", href: "/work/herth-buss" }],
    preview: { type: "diagram", alt: "Simplified diagram of the Herth+Buss backend and its integrations." },
  },
  {
    slug: "vouch-sales",
    title: "Vouch Sales",
    kind: "Referral-based sales platform",
    period: "2023 – 2025",
    problem:
      "A referral-driven sales platform where people create and share proposals that turn into qualified leads.",
    contribution:
      "I built the in-app proposal builder from scratch and added server-side rendering for public routes, on a .NET 8 Minimal API with Next.js.",
    outcome:
      "Public pages render on the server for performance and SEO, and early deployments were refined with testing clients.",
    stack: [".NET 8", "C#", "Minimal API", "Next.js", "SSR"],
    links: [{ label: "Read the case study", href: "/work/vouch-sales" }],
    preview: { type: "diagram", alt: "Simplified diagram of a proposal being built from blocks and shared." },
  },
  {
    slug: "brainsafe",
    title: "Brainsafe",
    kind: "Web and mobile app for concussion recovery",
    period: "2023 – 2025",
    problem: "A production web and mobile application that supports athletes through concussion recovery.",
    contribution:
      "As the only full-stack developer in a five-person team, I built and maintained the .NET backend and the React web interface, and managed release deployments.",
    outcome:
      "I optimized API and database operations to cut response times for an app available on iOS and Android.",
    stack: [".NET", "C#", "React", "Azure", "Azure Functions"],
    links: [{ label: "Read the case study", href: "/work/brainsafe" }],
    preview: { type: "diagram", alt: "Simplified diagram of one .NET backend serving web and mobile apps." },
  },
];

/** Long-form case studies for the CV projects, first person, from the CV. */
export const caseStudies: Record<
  string,
  {
    role: string;
    context: string;
    did: ReadonlyArray<string>;
    keywords: ReadonlyArray<string>;
  }
> = {
  "herth-buss": {
    role: "Senior Software Engineer at Ascentic",
    context:
      "Herth+Buss sells automotive aftermarket parts online. I lead the backend of its e-commerce platform, which works hand in hand with SAP for prices, stock and orders.",
    did: [
      "Led end-to-end backend development of a .NET 8 modular monolith for the platform.",
      "Designed and implemented user migration and account management, with isolated customer data storage, validated bulk imports and rollback.",
      "Integrated Microsoft Entra ID (Azure AD) for administrator single sign-on, role-based access control and audit logging.",
      "Integrated SAP ERP SOAP services for pricing, inventory and order processing, alongside external REST APIs for product data synchronization.",
      "Implemented background jobs that automate synchronization and keep data consistent across the integrated systems.",
      "Designed and provisioned the Azure App Service and SQL Server infrastructure for hosting and storage.",
      "Set up the repositories, Git branching strategy and development standards from the start of the project.",
      "Used Claude Code and Codex to support development, debugging and code review.",
    ],
    keywords: [
      ".NET 8", "C#", "ASP.NET Core", "Azure App Service", "SQL Server", "Microsoft Entra ID", "Azure AD", "SSO", "RBAC",
      "User migration", "SAP integration", "SOAP", "REST APIs", "Modular monolith", "Background jobs", "Git", "CI/CD",
      "AI-assisted development", "Claude Code", "Codex",
    ],
  },
  "vouch-sales": {
    role: "Software Engineer at Ascentic",
    context:
      "Vouch Sales is a referral-driven sales platform. People create proposals, share them, and the shared proposals bring in qualified leads.",
    did: [
      "Worked on the development of the referral-driven sales platform, where users create and share proposals that generate qualified leads.",
      "Built a custom in-app proposal builder from scratch as part of the core product workflow.",
      "Implemented server-side rendering for public routes to improve performance and SEO.",
      "Supported early-stage deployments and worked closely with testing clients to refine the functionality.",
    ],
    keywords: [".NET 8", "C#", "Minimal API", "Next.js", "SSR", "REST APIs", "Business workflows"],
  },
  brainsafe: {
    role: "Software Engineer at Ascentic",
    context:
      "Brainsafe is a production web and mobile application that supports athletes in concussion recovery, available on iOS and Android.",
    did: [
      "Contributed to the development of the production web and mobile application.",
      "Built and maintained the backend with .NET and the web interface with React, as the sole full-stack developer in a five-person team.",
      "Managed release deployments and supported the live production environments.",
      "Optimized API and database operations to reduce response times and improve scalability.",
    ],
    keywords: [
      ".NET", "C#", "React", "Azure", "REST APIs", "Production systems", "Performance optimization", "Agile development", "Azure Functions",
    ],
  },
};
