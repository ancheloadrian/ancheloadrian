/**
 * Everything the page says lives here. The CV (public/cv) is the source of
 * truth for roles, dates, employers, skills and contact details; the Royal
 * Crown Bearings copy comes from that project's own repository and live site.
 *
 * Three rules for every word a visitor can read (docs/content.md): it speaks about Adrian in the
 * third person, because Thock stands beside it and "I" would be him; it never mentions AI; and the
 * software comes first, the visuals second. `npm run copy` checks the first two.
 *
 * Change a word here and every section that uses it updates.
 */

export const profile = {
  firstName: "Adrian",
  lastName: "Anchelo",
  /** As it appears on the CV. */
  fullName: "Adrian Anchelo",
  role: "Senior Software Engineer",
  employer: "Ascentic",
  location: "Colombo, Sri Lanka",
  /** For the local time under the location ("9.41 am now, 5.5 hours ahead of UTC"). */
  timeZone: "Asia/Colombo",
  utcOffset: "5.5 hours ahead of UTC",
} as const;

export const contact = {
  /** The title is two lines, as it breaks on the page. */
  title: ["Work with", "Adrian."],
  intro: "Software first, with the visuals to match.",
  email: "ancheloadrian5@gmail.com",
  /** Formatted exactly as on the CV. */
  phoneDisplay: "+94 (76) 62 52 770",
  phoneTel: "+94766252770",
  linkedinUrl: "https://www.linkedin.com/in/ancheloadrian",
  linkedinLabel: "linkedin.com/in/ancheloadrian",
  location: "Colombo, Sri Lanka",
  /** The CV download, served from public/cv.pdf. Replace that file to update it. */
  cvUrl: "/cv.pdf",
  cvDownloadName: "Adrian-Anchelo-CV.pdf",
} as const;

/** What search engines, browser tabs and shared links show. The title is the name alone, in the order of
    the site's address, as Adrian asked; the page and the CV say "Adrian Anchelo". */
export const site = {
  title: "Anchelo Adrian",
  /** 110 to 160 characters. */
  description:
    "Adrian Anchelo is a senior software engineer who builds business apps with C#, .NET and SQL Server. He also makes video, images, 3D models and 3D websites.",
  /** The public address, without a slash at the end. The canonical links, the share image and the
      sitemap are built from it. */
  url: "https://ancheloadrian.com",
  /** What the share card shows, for the pages that name it themselves. The home page's own, longer
      description is src/app/opengraph-image.alt.txt. */
  cardAlt: "“Meet Adrian!” in large letters. Thock, a small character with a red Esc key for a helmet, stands on the name.",
} as const;

/** The nav pills, in page order. */
export const navLinks = [
  { href: "#process", label: "Process" },
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
] as const;

/** The landing screen. The tagline is the CV's own description, cut to two lines that break where a
    reader would pause. The headline is Thock introducing Adrian: he stands on it, so it can't say "I'm". */
export const hero = {
  logo: "adrian",
  badge: "dev",
  tagline: ["Senior software engineer", "building business apps"],
  line1: "MEET",
  line2: "ADRIAN!",
  cta: "Say hello",
} as const;

/** About: large statements. Parts marked `mark` get a lime highlighter, one per paragraph. */
export const aboutParagraphs: ReadonlyArray<ReadonlyArray<{ text: string; mark?: boolean }>> = [
  [
    { text: "Adrian is a senior software engineer at Ascentic in Colombo. He owns " },
    { text: "backend features", mark: true },
    { text: " from the first conversation about requirements to the release that puts them in production." },
  ],
  [
    { text: "Most of his work is in C#, .NET and SQL Server. He builds modular systems and ERP integrations, and uses code reviews, refactoring and CI/CD to keep the code " },
    { text: "easy to change", mark: true },
    { text: "." },
  ],
  [
    { text: "He works closely with stakeholders and cross-functional teams to " },
    { text: "clarify requirements", mark: true },
    { text: ", spot technical risks early and deliver on time." },
  ],
  [
    { text: "Beyond software, he edits footage, makes " },
    { text: "video, images and 3D models", mark: true },
    { text: ", and builds 3D websites like this one. All of it helps when a product is easier to show than to explain." },
  ],
];

export type Role = {
  title: string;
  org: string;
  client?: string;
  start: string;
  end: string;
  summary: string;
  /** Two or three short lines under the summary, from the CV's bullets for the role. */
  points: ReadonlyArray<string>;
};

export const experience: ReadonlyArray<Role> = [
  {
    title: "Senior Software Engineer",
    org: "Ascentic",
    client: "Herth+Buss",
    start: "2025",
    end: "present",
    summary: "Adrian owns backend features end to end, from complex business requirements through design to production.",
    points: [
      "Contributes to architecture decisions about application design, integration patterns, data access and service boundaries.",
      "Guides development through code reviews, refactoring and engineering discussions.",
      "Improves how software is built and released, with automation and CI/CD.",
    ],
  },
  {
    title: "Software Engineer",
    org: "Ascentic",
    client: "Brainsafe & Vouch",
    start: "2023",
    end: "2025",
    summary: "He built and maintained production full-stack business applications on .NET and SQL Server.",
    points: [
      "Implemented complex workflows for client-facing and internal enterprise systems.",
      "Supported production releases and resolved issues to keep the systems stable.",
      "Worked closely with QA and product teams in an agile process.",
    ],
  },
  {
    title: "Internship",
    org: "Ascentic",
    start: "2021",
    end: "2022",
    summary: "He added features and fixed defects across HR and research consent applications.",
    points: [
      "Extended role-based access control with user-based authorization.",
      "Worked with developers, QA and stakeholders to clarify requirements and break down features.",
    ],
  },
];

export const education = {
  degree: "BSc in Computer Science",
  honours: "First Class Honours",
  school: "University of Westminster",
  start: "2020",
  end: "2023",
} as const;

/** The keyword lists from the three CV projects, grouped and nothing added (the AI tools are left out,
    see docs/content.md); and last the visuals, which Adrian told us himself (see `visuals` below). Six
    groups fill two rows of three. */
export const skills: ReadonlyArray<{ group: string; items: ReadonlyArray<string> }> = [
  {
    group: "Backend",
    items: [".NET 8", "C#", "ASP.NET Core", "Minimal API", "REST APIs", "SOAP", "Background jobs", "Modular monolith"],
  },
  { group: "Data & cloud", items: ["SQL Server", "Azure App Service", "Azure Functions", "Azure"] },
  {
    group: "Identity & integration",
    items: ["Microsoft Entra ID (Azure AD)", "SSO", "RBAC", "SAP integration", "User migration", "Business workflows"],
  },
  { group: "Frontend", items: ["React", "Next.js", "SSR"] },
  {
    group: "Practice",
    items: ["Git", "CI/CD", "Agile development", "Performance optimization", "Production systems"],
  },
  {
    group: "Visuals",
    items: ["Video editing", "Video creation", "Image creation", "Image editing", "Image enhancement", "3D modelling", "3D websites"],
  },
];

/**
 * Visuals, the second thing Adrian does, after the software: video, images and 3D. He told us that he
 * edits video and makes it; makes, edits and enhances images; makes 3D models; and builds 3D
 * websites. None of it is on the CV. So the copy says what he can do and stops there: no tools,
 * clients or results until he gives them, and nothing about AI, ever (docs/content.md).
 */
export const visuals = {
  title: "Visuals",
  intro: "The person who builds your app can also make the video, images and 3D that explain it.",
} as const;

/** One line of what he does in a block of the Visuals section: a small label and a sentence. */
export type Point = { title: string; body: string };

export const video = {
  label: "Video",
  /** On its card on the landing screen, like a chapter's `card`. */
  card: "Edited footage and shots you can’t film",
  points: [
    { title: "Editing", body: "Adrian cuts footage into a finished video, with the right shots in the right order at the right length." },
    { title: "Creation", body: "When there is nothing to film, he makes the shot from a brief or a still image." },
  ] as ReadonlyArray<Point>,
  links: [{ label: "Ask about a video", href: "#contact" }],
  /** The film on the section's timeline: a stand-in with Thock until there are clips of Adrian's
      own to show (docs/content.md says how to swap it). Times in seconds; src/film.ts draws each
      shot to this list and `npm run film` renders it, so change the two together. */
  film: {
    length: 9,
    /** The moment shown before it plays. */
    posterAt: 6.2,
    caption: "A demo cut starring Thock. The lime clip stands for a shot that was never filmed.",
    alt: "Nine-second demo film without sound. Thock balances a product on his helmet, and three more Thocks look at it and don’t get it. Then he rides past on a paper plane, and all three cheer.",
    shots: [
      { id: "product", start: 0, made: "Footage", title: ["You have", "a product."] },
      { id: "crowd", start: 2.2, made: "Footage", title: ["Nobody", "gets it yet."] },
      { id: "plane", start: 4.2, made: "Created", title: ["Add a shot", "you can’t film."] },
      { id: "cheer", start: 6.9, made: "Footage", title: ["Now", "they do."] },
    ],
  },
} as const;

/** Two pictures of the same thing, one over the other, with a handle to slide between them.
    `npm run posters` renders them (src/posters.ts), so they are stand-ins like the demo film. */
export type Comparison = {
  /** File stems in public/posters/, and the tag each one carries. */
  left: { image: string; tag: string };
  right: { image: string; tag: string };
  caption: string;
  /** What the two pictures show, for anyone who can't see them. */
  alt: string;
};

export const images = {
  label: "Images",
  card: "Created, edited and enhanced",
  points: [
    { title: "Creation", body: "Adrian makes new pictures from a brief or a reference image." },
    { title: "Editing", body: "He swaps the background, changes the light or removes an object that shouldn’t be there." },
    { title: "Enhancement", body: "He turns small, blurry or grainy pictures into ones that are sharp enough to use." },
  ] as ReadonlyArray<Point>,
  links: [{ label: "Ask about an image", href: "#contact" }],
  comparison: {
    left: { image: "image-before", tag: "Before" },
    right: { image: "image-after", tag: "After" },
    caption: "A demo with Thock. On the left is the picture you have, on the right the one you get back.",
    alt: "A demo picture of Thock in two versions. Before, he is blurred and grainy in front of a grey wall. After, he is sharp and bright on a cloud in a lime sky.",
  } as Comparison,
} as const;

export const threeD = {
  label: "3D",
  card: "Models, characters and websites",
  points: [
    { title: "Models", body: "Adrian makes 3D models of products, objects and characters." },
    { title: "Websites", body: "He builds websites with live 3D that moves as you scroll. You’re on one now." },
  ] as ReadonlyArray<Point>,
  links: [
    { label: "Ask about 3D", href: "#contact" },
    { label: "See Thock jump again", href: "#top" },
  ],
  comparison: {
    left: { image: "model-mesh", tag: "Mesh" },
    right: { image: "model-finished", tag: "Finished" },
    caption: "Thock himself, a 3D model made for this site.",
    alt: "The same 3D model of Thock in two versions. The left one shows only the lines of the mesh. The right one shows the finished character with colour, light and a shadow.",
  } as Comparison,
} as const;

/** `caseStudy`: the link opens over the page (src/ui/case-study.tsx). */
export type ProjectLink = { label: string; href: string; external?: boolean; caseStudy?: boolean };

/** A case study's address. */
export const casePath = (slug: string) => `/work/${slug}`;

export type Project = {
  slug: string;
  title: string;
  kind: string;
  period: string;
  /** What was needed, or what the product is. Shown under "The brief". */
  brief: string;
  contribution: string;
  outcome: string;
  stack: ReadonlyArray<string>;
  links: ReadonlyArray<ProjectLink>;
  preview: Preview;
};

/**
 * What a project's frame shows. `screen` is the laptop's finished screen, `diagram` a
 * simplified schematic drawn from the data below, `image` a real screenshot (put the
 * file in /public). `alt` describes the picture; `caption` is printed under it.
 */
export type Preview =
  | { type: "screen"; alt: string; caption: string }
  | { type: "image"; src: string; width: number; height: number; alt: string; caption: string }
  | { type: "diagram"; diagram: Diagram; alt: string; caption: string };

/** `hot` picks a box out in lime: the piece the project's own text talks about most. */
export type DiagramBox = { title: string; sub?: string; hot?: boolean };

/** Three bands, top to bottom: what uses the system, the system, what it talks to.
    Keep titles short: on phones a row of three shows its titles only. */
export type Diagram = {
  /** Boxes above the core, each joined to it. */
  above?: ReadonlyArray<DiagramBox>;
  /** Or a sequence above the core, joined left to right. The first box can list its rows. */
  steps?: ReadonlyArray<DiagramBox & { rows?: ReadonlyArray<string> }>;
  core: { tag: string; title?: string; sub?: string; parts?: ReadonlyArray<DiagramBox> };
  /** Boxes below the core, each joined to it. */
  below?: ReadonlyArray<DiagramBox>;
};

/** Under the "Selected work" heading. Royal Crown Bearings is Adrian's own project; the other three are on the CV. */
export const workIntro =
  "The first is a live site you can visit. The other three are client projects from Adrian’s CV, shown as simplified diagrams.";

/** The three headings on every project card; a case study uses the middle one too. */
export const projectLabels = { brief: "The brief", contribution: "What Adrian did", outcome: "The outcome" } as const;

export const projects: ReadonlyArray<Project> = [
  {
    slug: "royal-crown-bearings",
    title: "Royal Crown Bearings",
    kind: "Catalogue and enquiry site",
    period: "2026",
    brief:
      "A Sri Lankan supplier of bearings, V-belts and oil seals needed its catalogue online, and a simple way for buyers to ask about several parts in one go.",
    contribution:
      "He designed and built the site. It has a catalogue generated from Supabase as static pages, part search, an enquiry list that buyers can send, an admin console and push alerts for new enquiries.",
    outcome:
      "The site is live at royalcrownbearings.lk with 18 product categories, and every new enquiry reaches the team as a push notification.",
    stack: ["Astro", "Tailwind CSS", "Supabase", "Cloudflare Pages"],
    links: [
      { label: "Visit the live site", href: "https://royalcrownbearings.lk", external: true },
      { label: "Replay the walkthrough", href: "#process" },
    ],
    preview: {
      type: "screen",
      alt: "Demo recreation of a Royal Crown Bearings product page. The 6000-2RS ball bearing is in stock, and there is one part on the enquiry list.",
      caption: "Recreated from the project’s source, with sample data.",
    },
  },
  {
    slug: "herth-buss",
    title: "Herth+Buss",
    kind: "E-commerce platform for aftermarket parts",
    period: "2025 to present",
    brief:
      "The store sells automotive aftermarket parts, and its pricing, inventory and orders live in SAP. Existing users had to be migrated, and administrators needed single sign-on.",
    contribution:
      "He leads end-to-end backend development of a .NET 8 modular monolith. That covers user migration, Entra ID sign-in with role-based access and audit logging, SAP and REST integrations, background sync jobs and the Azure setup.",
    outcome:
      "Pricing, inventory and order processing run through the SAP integration, and background jobs keep product data consistent across systems.",
    stack: [".NET 8", "C#", "ASP.NET Core", "SQL Server", "Azure App Service", "Entra ID", "SAP (SOAP)"],
    links: [{ label: "Read the case study", href: casePath("herth-buss"), caseStudy: true }],
    preview: {
      type: "diagram",
      alt: "Simplified diagram of the Herth+Buss platform. Customers use the storefront, and administrators sign in with Microsoft Entra ID. Both reach a .NET 8 modular monolith on Azure App Service, which talks to SAP ERP, the product data APIs and SQL Server.",
      caption: "Simplified from the CV. The boxes are areas of work, not the real module names.",
      diagram: {
        above: [
          { title: "Storefront", sub: "customer accounts and orders" },
          { title: "Admin", sub: "Entra ID sign-in, roles, audit log" },
        ],
        core: {
          tag: "Azure App Service",
          title: ".NET 8 modular monolith",
          sub: "ASP.NET Core, C#",
          parts: [{ title: "Accounts" }, { title: "Pricing & orders" }, { title: "Sync jobs" }],
        },
        below: [
          { title: "SAP ERP", sub: "prices, inventory and orders over SOAP", hot: true },
          { title: "Product data", sub: "external REST APIs" },
          { title: "SQL Server", sub: "isolated customer data" },
        ],
      },
    },
  },
  {
    slug: "vouch-sales",
    title: "Vouch Sales",
    kind: "Referral-based sales platform",
    period: "2023 to 2025",
    brief:
      "The platform runs on referrals. People create and share proposals, and those proposals turn into qualified leads.",
    contribution:
      "He built the in-app proposal builder from scratch and added server-side rendering to the public pages, with Next.js at the front and a .NET 8 Minimal API behind it.",
    outcome:
      "Public pages render on the server for better performance and SEO, and the features were refined with testing clients during the early deployments.",
    stack: [".NET 8", "C#", "Minimal API", "Next.js", "SSR"],
    links: [{ label: "Read the case study", href: casePath("vouch-sales"), caseStudy: true }],
    preview: {
      type: "diagram",
      alt: "Simplified diagram of a proposal on its way through Vouch Sales. It is put together in the in-app builder, shared as a public page and comes back as a qualified lead. The platform runs on Next.js, with server-rendered public pages, and a .NET 8 Minimal API.",
      caption: "Simplified from the CV. It shows the flow of a proposal, not the real interface.",
      diagram: {
        steps: [
          { title: "Proposal builder", hot: true, rows: ["Introduction", "The offer", "Pricing"] },
          { title: "Shared page", sub: "a public link" },
          { title: "Qualified lead", sub: "back to the sender" },
        ],
        core: {
          tag: "Built with",
          parts: [
            { title: "Next.js", sub: "server-rendered public pages" },
            { title: ".NET 8 Minimal API", sub: "REST APIs, business workflows" },
          ],
        },
      },
    },
  },
  {
    slug: "brainsafe",
    title: "Brainsafe",
    kind: "Web and mobile app for concussion recovery",
    period: "2023 to 2025",
    brief: "The app supports athletes as they recover from a concussion. It runs in production on the web and on mobile.",
    contribution:
      "As the only full-stack developer in a five-person team, he built and maintained the .NET backend and the React web interface, and managed release deployments.",
    outcome:
      "He optimized API and database operations to cut response times for an app available on iOS and Android.",
    stack: [".NET", "C#", "React", "Azure", "Azure Functions"],
    links: [{ label: "Read the case study", href: casePath("brainsafe"), caseStudy: true }],
    preview: {
      type: "diagram",
      alt: "Simplified diagram of the Brainsafe app. A React web app and the iOS and Android apps share one .NET backend on Azure, which reads from a database tuned for faster responses.",
      caption: "Simplified from the CV. It shows how the pieces relate, not the real architecture.",
      diagram: {
        above: [
          { title: "Web app", sub: "React" },
          { title: "Mobile app", sub: "iOS and Android" },
        ],
        core: { tag: "Azure", title: ".NET backend", sub: "REST APIs, Azure Functions" },
        below: [{ title: "Database", sub: "queries tuned for faster responses", hot: true }],
      },
    },
  },
];

/** Long-form case studies for the CV projects, from the CV's own lines (without the one about AI tools).
    Each has a page at /work/<slug>; its `context` is also the page's description in search results
    (110 to 160 characters). */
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
      "Herth+Buss sells automotive aftermarket parts. Adrian leads the backend of its online store, which relies on SAP for prices, stock and orders.",
    did: [
      "Led end-to-end backend development of a .NET 8 modular monolith for the platform.",
      "Designed and implemented user migration and account management, with isolated customer data storage, validated bulk imports and rollback.",
      "Integrated Microsoft Entra ID (Azure AD) for administrator single sign-on, role-based access control and audit logging.",
      "Integrated SAP ERP SOAP services for pricing, inventory and order processing, alongside external REST APIs for product data synchronization.",
      "Implemented background jobs that automate synchronization and keep data consistent across the integrated systems.",
      "Designed and provisioned the Azure App Service and SQL Server infrastructure for hosting and storage.",
      "Set up the repositories, Git branching strategy and development standards from the start of the project.",
    ],
    keywords: [
      ".NET 8", "C#", "ASP.NET Core", "Azure App Service", "SQL Server", "Microsoft Entra ID", "Azure AD", "SSO", "RBAC",
      "User migration", "SAP integration", "SOAP", "REST APIs", "Modular monolith", "Background jobs", "Git", "CI/CD",
    ],
  },
  "vouch-sales": {
    role: "Software Engineer at Ascentic",
    context:
      "Vouch Sales is a referral-driven sales platform. People create proposals and share them, and the shared proposals bring in qualified leads.",
    did: [
      "Worked on the development of the platform, across its .NET 8 Minimal API and its Next.js frontend.",
      "Built a custom in-app proposal builder from scratch as part of the core product workflow.",
      "Implemented server-side rendering for public routes to improve performance and SEO.",
      "Supported early-stage deployments and worked closely with testing clients to refine the functionality.",
    ],
    keywords: [".NET 8", "C#", "Minimal API", "Next.js", "SSR", "REST APIs", "Business workflows"],
  },
  brainsafe: {
    role: "Software Engineer at Ascentic",
    context:
      "Brainsafe is a web and mobile application that supports athletes as they recover from a concussion. It runs in production and is available on iOS and Android.",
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

/** The projects that have a case study, in page order: "On to …" goes round them. */
export const caseProjects: ReadonlyArray<Project> = projects.filter((p) => p.slug in caseStudies);
/** A case study's title in the browser tab and in search results; the site's title follows it. */
export const caseTitle = (p: Project) => `${p.title} case study`;

/** In the footer of the page that shows them. */
export const footerNote =
  "Thock and the laptop are illustrations. The laptop screen, the film and the pictures of Thock are demos.";

/**
 * "How Adrian builds a feature": one real feature, followed through four layers.
 *
 * The feature is the enquiry list on Royal Crown Bearings
 * (royalcrownbearings.lk): a buyer adds the 6000-2RS bearing and later sends
 * the list. Every code excerpt below is taken from that project's source and
 * shortened with "…". The laptop screens are recreations for this portfolio
 * and use sample data, which is labelled on screen.
 *
 * Each chapter's `steps` are the screen states the laptop moves through as
 * the chapter scrolls by. To follow a different feature, change this file
 * and the screen components in app/_screens; the scroll animation reads only
 * the number of chapters and steps.
 */

export const feature = {
  project: "Royal Crown Bearings",
  site: "royalcrownbearings.lk",
  siteUrl: "https://royalcrownbearings.lk",
  categoryPath: "/categories/deep-groove-ball",
  /** A real product from the live catalogue. */
  product: {
    code: "6000-2RS",
    family: "Ball bearings",
    category: "Deep Groove Ball Bearings",
    dimensions: "Ø10 × Ø26 × 8 mm",
    bore: "10 mm",
    od: "26 mm",
    width: "8 mm",
    availability: "In Stock",
  },
  /** The action label, exactly as on the live site. */
  action: "Add to Enquiry List",
  secondaryAction: "Enquire Now",
  listLabel: "Enquiry List",
  storageKey: "rcb.enquiryList.v1",
  /** Sample values used on screen. Not real data. */
  demo: {
    buyer: "Demo Buyer",
    phone: "+94 70 000 0000",
    email: "buyer@example.com",
    message: "2 pcs, delivery to Colombo",
    enquiryId: 1042,
    productId: 318,
  },
} as const;

export type ChapterId = "design" | "frontend" | "backend" | "delivery";

export type Chapter = {
  id: ChapterId;
  number: string;
  /** Small label beside the number, as in the reference's service list. */
  label: string;
  title: string;
  summary: string;
  /** The highlighted detail under the summary. Keep the four about the same height (the
      chapters share one cell): a list item is one line, the decision three, the code four. */
  detail:
    | { kind: "decision"; heading: string; body: string }
    | { kind: "code"; heading: string; file: string; code: string }
    | { kind: "steps"; heading: string; items: ReadonlyArray<{ title: string; body: string }> }
    | { kind: "facts"; heading: string; items: ReadonlyArray<string> };
  /** Screen states shown on the laptop, in order. */
  steps: ReadonlyArray<string>;
  /** One line for its card on the landing screen and for the list before the walkthrough starts. */
  card: string;
};

export const chapters: ReadonlyArray<Chapter> = [
  {
    id: "design",
    number: "01",
    label: "Design",
    title: "Design",
    summary:
      "Adrian starts with the card a buyer reads. The part code comes first, then the dimensions, the stock status and one clear action.",
    detail: {
      kind: "decision",
      heading: "The decision",
      body: "Each section has one filled action. “Add to Enquiry List” is the only gold button, and “Enquire Now” steps back to an outline, so the next move is never in doubt.",
    },
    steps: ["Wireframe", "Hierarchy", "Spacing", "One action"],
    card: "From a wireframe to one clear action",
  },
  {
    id: "frontend",
    number: "02",
    label: "Frontend",
    title: "Frontend",
    summary:
      "The wireframe becomes the real Astro component. One click adds the bearing, and the count in the header updates at once.",
    detail: {
      kind: "code",
      heading: "The click",
      file: "src/pages/product/[id].astro",
      code: `addBtn?.addEventListener('click', () => {
  const product = JSON.parse(addBtn.dataset.product!);
  window.rcbList?.add(product);
});`,
    },
    steps: ["Component", "Code", "Click", "Count"],
    card: "From the design to a button that works",
  },
  {
    id: "backend",
    number: "03",
    label: "Backend",
    title: "Backend & data",
    summary:
      "The list stays in the buyer’s browser until they send it. Then Supabase stores the enquiry and a Cloudflare function alerts the team.",
    detail: {
      kind: "steps",
      heading: "Follow the click",
      items: [
        { title: "On the device", body: "Saved in the browser, no account." },
        { title: "Submit", body: "Name, phone, email and a message." },
        { title: "Saved", body: "One enquiry row, plus a row per part." },
        { title: "Notified", body: "A function re-reads it, then sends a push." },
      ],
    },
    steps: ["On the device", "Submit", "Saved", "Notified"],
    card: "From one click to a row in Supabase",
  },
  {
    id: "delivery",
    number: "04",
    label: "Delivery",
    title: "Delivery",
    summary:
      "The catalogue is read from Supabase at build time and shipped as static pages on Cloudflare Pages, with the alert function beside them.",
    detail: {
      kind: "facts",
      heading: "How it ships",
      items: [
        "Every catalogue page is generated at build time.",
        "Enquiry list and admin pages stay out of search.",
        "Push keys live in Cloudflare, not in the browser.",
        "Catalogue changes go live with a redeploy.",
      ],
    },
    steps: ["Build", "Deploy", "Live", "Alert"],
    card: "From a build to a live alert",
  },
];

/** The walkthrough's own heading and introduction, shown until the first chapter starts.
    Narrow columns (phones, tablets) get the short intro. */
export const walkthrough = {
  title: "How Adrian builds a feature",
  intro: `Follow one real feature from ${feature.project}. A buyer adds the ${feature.product.code} bearing to an enquiry list. Scroll through its four layers, or pick one.`,
  introShort: `Follow one real feature from start to finish. A buyer adds the ${feature.product.code} bearing to the enquiry list on ${feature.project}.`,
  /** Heading of the list of chapters shown before the first one starts (each line is that chapter's `card`). */
  agenda: "The four layers",
  cue: "Keep scrolling",
} as const;

/** Shown under each chapter so the demo is never mistaken for live data. */
export const demoNote =
  "The laptop screen is a demo recreated from the project’s source. Names, IDs and messages on it are sample data.";
/** The same label where there is only room for a few words (phones). */
export const demoNoteShort = "Demo screen · sample data";
