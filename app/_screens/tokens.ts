/**
 * Colours of the Royal Crown Bearings interface, copied from that project's
 * theme (src/styles/global.css), so the recreated screens look like the
 * product they demonstrate. The design-tool chrome uses the portfolio palette.
 */
export const rcb = {
  ink900: "#05080F",
  ink800: "#0A0E14",
  ink700: "#0F141E",
  ink600: "#151B28",
  ink500: "#1C2333",
  ink400: "#2A3344",
  chrome50: "#F4F6FA",
  chrome100: "#E2E7F0",
  chrome200: "#C2CCDB",
  gold: "#D4AF37",
  amber: "#FFB347",
  emerald: "#34d399",
} as const;

export const tool = {
  canvas: "#ecece8",
  dot: "#cfd0cb",
  frame: "#ffffff",
  wire: "#dcddd8",
  wireStrong: "#c4c5c0",
  text: "#222220",
  muted: "#6f6f69",
  lime: "#e5ff00",
  guide: "#d23b6b",
} as const;

/**
 * The laptop screen is designed at this size and scaled to fit, which on a
 * laptop-sized browser is roughly half size. Type on it is therefore large
 * (18px and up), and each state is composed around one readable action.
 */
export const SCREEN_W = 960;
export const SCREEN_H = 600;
export const BAR_H = 40;
