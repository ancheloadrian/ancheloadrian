/** The page's display face as a CSS font-family list, for text drawn on canvases
    (the ESC legend on Thock's helmet). next/font gives the face a generated
    family name, published on <html> as --font-host; outside the page (or before
    the layout's class is applied) the plain family name is used. */
export function displayFont() {
  const plain = '"Host Grotesk", "Arial Rounded MT Bold", system-ui, sans-serif';
  if (typeof document === "undefined") return plain;
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-host").trim();
  return v ? `${v}, "Arial Rounded MT Bold", system-ui, sans-serif` : plain;
}

/** The same for the keyboard page's rounded face (its keycaps), published on the page's root as --font-rounded. */
export function roundedFont(root: Element) {
  const v = getComputedStyle(root).getPropertyValue("--font-rounded").trim();
  return `${v || '"M PLUS Rounded 1c"'}, "Arial Rounded MT Bold", system-ui, sans-serif`;
}
