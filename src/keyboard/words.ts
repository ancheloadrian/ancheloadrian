import { profile } from "../content";

/* Every word of the keyboard page's interface (the CV itself is in cv.ts). [Space] is drawn as a key.
   Where a keyboard and a touch screen need different words, there is a `keys` and a `touch`. */

export type Said = string | { keys: string; touch: string };
export const say = (s: Said, touch: boolean) => (typeof s === "string" ? s : touch ? s.touch : s.keys);

/** The address, in one place: the home page leads here too. */
export const KEYBOARD_PATH = "/keyboard";

export const page = {
  /** In the tab and in search results; the site's title follows it. */
  title: "Keyboard CV",
  /** 110 to 160 characters. */
  description:
    "Adrian Anchelo’s CV as a small game. Walk Thock across a giant keyboard and slam through the coloured keys to open each section.",
  /** The link that only shows when it has the keyboard's focus: the way in for anyone who can't click Thock. */
  link: "Read Adrian’s CV on Thock’s keyboard",
  /** What the picture shows, for anyone who can't see it. */
  board: "A giant keyboard seen from an isometric angle. A small character walks and jumps across its keys.",
  home: "Back up to the site",
} as const;

export const intro = {
  role: `${profile.role} in ${profile.location}`,
  lede: {
    keys: "Adrian’s CV is hidden under this keyboard. Each coloured key holds one section. Walk Thock onto a key, jump, then slam through the keycap to drop in.",
    touch: "Adrian’s CV is hidden under this keyboard. Each coloured key holds one section. Walk Thock onto a key, then tap Slam to break through the keycap.",
  },
  /** Without 3D the card is a menu. */
  noBoard: "This browser could not start the 3D keyboard, so the game is off. The CV is all here. Pick a section.",
  start: "Start playing",
  /** On the same button until the 3D has arrived. */
  wait: "Setting up the keyboard",
  skip: "Skip the game and read the CV",
} as const;

export const help = {
  title: "Controls",
  text: {
    keys: "Each coloured key holds one section of the CV. Stand on it, jump, then slam to break through. Thock stops at edges, so jump the gaps. The keys at the top open any section directly. The desk light follows the time in Colombo. Slam Fn to change it.",
    touch: "Each coloured key holds one section of the CV. Stand on it and tap Slam to break through. Thock stops at edges, so jump the gaps. The keys at the top open any section directly. The desk light follows the time in Colombo. Slam Fn to change it.",
  },
  resume: "Keep playing",
  controls: {
    keys: [
      ["Walk", "[W][A][S][D] or the arrow keys"],
      ["Jump", "[Space]"],
      ["Slam", "[Shift] while in the air"],
      ["Leave a section", "[Esc]"],
    ],
    touch: [
      ["Walk", "Drag the pad, or anywhere on the left"],
      ["Jump", "The Jump button"],
      ["Slam", "The Slam button, on a coloured key"],
    ],
  },
} as const;

/** The line at the bottom of the screen while playing. */
export const hints = {
  walk: { keys: "Walk with [W][A][S][D] or the arrow keys.", touch: "Drag the pad on the left to walk." },
  jump: {
    keys: "The keys have gaps between them. Press [Space] to hop onto the next key.",
    touch: "The keys have gaps between them. Tap [Jump] to hop onto the next key.",
  },
  slam: {
    keys: "Stand on a coloured key, press [Space] then [Shift] while you are in the air.",
    touch: "Stand on a coloured key and tap [Slam].",
  },
  nice: "Nice.",
  fell: "Mind the gaps. You come back on the last key you stood on.",
  ground: { keys: "Jump first. [Shift] only works in the air.", touch: "Jump first. [Slam] only works in the air." },
  plain: "That key is solid. Only the coloured keys break.",
  focus: "Click the keyboard to steer Thock again.",
} as const satisfies Record<string, Said>;
export type HintId = keyof typeof hints;

/** The label over the key Thock is near. */
export const tag = {
  how: { keys: "Space, then Shift in the air", touch: "Tap Slam" },
  opened: "Opened",
  light: "Desk light",
} as const;

/** Written on the desk mat around the board, like the dimensions on a drawing. */
export const drawing = {
  plate: "Portfolio keyboard, 60% ANSI, 61 keys",
  unit: "1u = 19.05 mm",
  width: "15u = 285.75 mm",
  depth: "5u = 95.25 mm",
} as const;

export const hud = {
  dock: "Open a section without playing",
  count: (n: number, all: number) => `${n} of ${all} sections opened`,
  music: "Music",
  sound: "Sound",
  help: "Controls",
  jump: "Jump",
  slam: "Slam",
  close: "Close",
  back: "Back to the keyboard",
  tabs: "Sections",
  foot: "Other sections",
} as const;

export const finish = { title: "All seven keys opened.", text: "That is the whole CV.", cv: "Get the PDF", contact: "Get in touch" } as const;

export const toasts = {
  copied: "Copied",
  copiedCv: "CV copied as text",
  copyBlocked: "Copying is blocked here. Select the text and copy it by hand.",
  lightCity: (time: string) => `Light set to the time in Colombo, ${time}`,
  lightDay: "Light set to day",
  lightNight: "Light set to night",
} as const;

/** The words on the section pages around the CV's own. */
export const onPage = {
  previous: (name: string) => `Back to ${name}`,
  next: (name: string) => `On to ${name}`,
  about: {
    contact: "Get in touch",
    cv: "Get the CV",
    now: (year: number) => `Now, in ${year}`,
    place: "Based in",
    time: (time: string) => `It is ${time} there now`,
    stack: "Core stack",
    degree: "Degree",
    focus: "What the work centres on",
  },
  experience: { title: "Three roles at Ascentic" },
  chart: (today: string) => `Bars run between the years printed on the CV. The current role runs up to today, ${today}.`,
  projects: { title: ["E-commerce,", "sales and healthcare"], next: "See the skills these add up to" },
  skills: {
    title: "The stack, key by key",
    intro: "Every keycap here comes from a project’s keyword list on the CV. The letters show which projects name it. Press one for the detail, or pick a project to see its stack.",
    filter: "Show the skills of one project",
    all: "All three projects",
    idle: "Press a keycap to see where it was used.",
    of: (project: string, n: number, all: number) => `${project} names ${n} of the ${all} keycaps here.`,
  },
  education: { chart: "Where the degree sits among the roles", next: "Read the experience" },
  resume: {
    download: "Download the PDF",
    copy: "Copy the CV as text",
    summary: "Profile summary",
    work: "Work experience",
    education: "Education",
    projects: "Projects",
    keywords: "Keywords",
  },
  contact: {
    title: "Get in touch",
    lede: "Reach Adrian by email, phone or LinkedIn.",
    email: "Email",
    phone: "Phone",
    linkedin: "LinkedIn",
    address: "Address",
    place: "Based in",
    copy: "Copy",
    /** After "Copy", for screen readers: three buttons say the same word. */
    copyWhat: { email: "the email address", phone: "the phone number", linkedin: "the LinkedIn address" },
    open: "Open",
    next: "Take the CV with you",
  },
} as const;
