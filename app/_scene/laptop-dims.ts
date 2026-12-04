/**
 * Laptop dimensions in world units (the bust is about 0.9 tall, so this is a
 * generous 16-inch machine; the extra size keeps its screen legible).
 */
export const LAPTOP = {
  width: 0.74,
  depth: 0.5,
  baseT: 0.022,
  lidH: 0.475,
  lidT: 0.012,
  /** Display area inside the lid (16:10), and its offset from the lid's bottom edge. */
  displayW: 0.69,
  displayH: 0.43125,
  displayBottom: 0.028,
};
