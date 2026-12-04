/**
 * "How I work": one real feature, followed through four layers.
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
  /** The highlighted detail under the summary. */
  detail:
    | { kind: "decision"; heading: string; body: string }
    | { kind: "code"; heading: string; file: string; code: string }
    | { kind: "steps"; heading: string; items: ReadonlyArray<{ title: string; body: string }> }
    | { kind: "facts"; heading: string; items: ReadonlyArray<string> };
  /** Screen states shown on the laptop, in order. */
  steps: ReadonlyArray<string>;
};

export const chapters: ReadonlyArray<Chapter> = [
  {
    id: "design",
    number: "01",
    label: "Design",
    title: "Design",
    summary:
      "I start with the card a buyer actually reads: the part code first, dimensions in mono, stock status, then one clear action.",
    detail: {
      kind: "decision",
      heading: "The decision",
      body: "One filled action per section. “Add to Enquiry List” is the only gold button; “Enquire Now” steps back to an outline, so the next move is never in doubt.",
    },
    steps: ["Wireframe", "Hierarchy", "Spacing", "One action"],
  },
  {
    id: "frontend",
    number: "02",
    label: "Frontend",
    title: "Frontend",
    summary:
      "The wireframe becomes the real Astro component. One click adds the bearing to the list, and the count in the header updates straight away.",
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
  },
  {
    id: "backend",
    number: "03",
    label: "Backend",
    title: "Backend & data",
    summary:
      "Until the buyer sends it, the list stays in their browser. Sending it writes the enquiry to Supabase, then a Cloudflare function checks it and alerts the team.",
    detail: {
      kind: "steps",
      heading: "Follow the click",
      items: [
        { title: "Kept on the device", body: "The list is saved in the browser. Nothing is sent and no account is needed." },
        { title: "Sent with details", body: "Name, phone, email and a message are required before it goes." },
        { title: "Stored in Supabase", body: "One row in enquiries, one row per part in enquiry_items." },
        { title: "Team alerted", body: "A function checks the id, re-reads the enquiry and sends a push notification." },
      ],
    },
    steps: ["On the device", "Submit", "Saved", "Notified"],
  },
  {
    id: "delivery",
    number: "04",
    label: "Delivery",
    title: "Delivery",
    summary:
      "The catalogue is fetched from Supabase at build time and shipped as static pages on Cloudflare Pages, with the notification function deployed beside them.",
    detail: {
      kind: "facts",
      heading: "How it ships",
      items: [
        "Every category and product page is generated at build time.",
        "The enquiry list and admin pages stay out of the sitemap and search.",
        "Notification keys live in Cloudflare, never in the browser.",
        "Catalogue changes go live with a redeploy.",
      ],
    },
    steps: ["Build", "Deploy", "Live", "Alert"],
  },
];

/** Shown under each chapter so the demo is never mistaken for live data. */
export const demoNote =
  "The laptop screen is a demo recreated from the project’s source. Names, ids and messages on it are sample data.";
