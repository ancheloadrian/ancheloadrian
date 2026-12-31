# 03 · Laptop screens

Frames: chapters [04](../frames/desktop-04-chapter-design.png) – [07](../frames/desktop-07-chapter-delivery.png)
Code: `src/screens/screen.tsx` (states), `src/screens/product-card.tsx`, `src/screens/rcb-page.tsx`,
`src/screens/parts.tsx`, `src/screens/tokens.ts` (sizes; colours come from `design/tokens.json` → `color.screen`)

## The canvas

- Designed at **960 × 600** (`SCREEN_W`, `SCREEN_H`) with a 40 px bar on top
  (`BAR_H`), then mapped onto the 3D laptop's display with a CSS `matrix3d`
  (`src/scene/projection.ts`). On a laptop-sized browser it shows at roughly half
  size, so type on it is 18 px and up and each state has one readable action.
- A notch (112 × 26, black) and a soft glare sit on top of every state.
- It is real HTML (React), not a texture: crisp at any zoom, and the same
  component is pinned onto the workspace poster when WebGL is missing.
- Colours: the Royal Crown Bearings palette (`color.screen.rcb`: ink 900–400,
  chrome 50–200, gold, amber, emerald), copied from that project's theme so the
  recreation looks like the product. The Design chapter's tool chrome uses
  `color.screen.tool` (canvas, dot grid, wireframe greys, lime, a pink guide).

## States: 4 chapters × 4 steps

Steps advance at 0, 24, 48 and 72% of each chapter's scroll segment.

| Chapter | Step 1 | Step 2 | Step 3 | Step 4 |
| --- | --- | --- | --- | --- |
| Design | **Wireframe**: grey boxes on the tool canvas | **Hierarchy**: part code first, dimensions in mono, stock status | **Spacing**: pink spacing guides around the card | **One action**: selection on "Add to Enquiry List", the only gold button |
| Frontend | **Component**: the real Astro product page | **Code**: the click handler excerpt over the page | **Click**: the cursor presses "Add to Enquiry List" | **Count**: the header's enquiry count goes to 1 |
| Backend & data | **On the device**: list kept in the browser | **Submit**: name, phone, email and message required | **Saved**: rows in `enquiries` and `enquiry_items` | **Notified**: a function checks the id and sends a push |
| Delivery | **Build**: catalogue fetched from Supabase at build time | **Deploy**: static pages to Cloudflare Pages | **Live**: the page on royalcrownbearings.lk | **Alert**: the push notification arrives |

Before the first chapter (landing and hold) the screen shows the design tool with
an empty frame. The Royal Crown Bearings row in Selected work shows Delivery,
step 3 (the live page, with nothing covering the product). The animated cursor (`cursorPlacement`) and the point Thock looks at
(`screenFocus`) are defined per state in `screen.tsx`; keep them pointing at the
state's one action when you change a layout.

## Honesty rules (content)

- Every state is a recreation labelled as a demo (see the demo note under each
  chapter). Names, ids, phone numbers and messages are sample data.
- Code excerpts are copied from the real project; don't invent code and present
  it as the project's.
- The part 6000-2RS (Ø10 × Ø26 × 8 mm) is a real catalogue item.

## When you change a screen

Update this table if a step's meaning changes, recapture frames 04–07 on every
viewport, and re-run `npm run posters` only if the laptop itself (3D) changed.
