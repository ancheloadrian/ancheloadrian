# Deployment

The page is fully static (`○ /` in the build output); no server code runs at
request time.

## Vercel (simplest)

Import the repo in Vercel; the defaults work (framework Next.js, `npm run build`).
Node 20.9 or newer.

## The site's address

The site lives at **https://ancheloadrian.com** (`site.url` in `src/content.ts`). The canonical links,
the share image, the site's name in search results, `/sitemap.xml` and the sitemap line in
`/robots.txt` are all built from it. If the address ever changes, change it there and nowhere else.

On the host, set `ancheloadrian.com` as the main domain and send `www.ancheloadrian.com` to it, so
there is one address and not two. (On Vercel: Settings → Domains.)

After the first deploy, open `/robots.txt` and `/sitemap.xml`, then add the site to Google Search
Console and submit the sitemap. Google's Rich Results Test shows whether it reads the structured
data, and LinkedIn's Post Inspector shows the card a shared link gets.

## Any static host (GitHub Pages, Cloudflare Pages, Netlify, S3)

Use Next's static export. Per the bundled docs
(`node_modules/next/dist/docs/app/guides/static-exports.md`), Cache Components
and Partial Prefetching aren't supported with static export yet, so in
`next.config.ts` set:

```ts
output: "export",
cacheComponents: false,
partialPrefetching: false,
```

and add this line to `src/app/robots.ts` and `src/app/sitemap.ts` (the normal build doesn't allow it):

```ts
export const dynamic = "force-static";
```

`npm run build` then writes the site to `out/`. Serve `out/` as is (tried on 1 January 2027). The case
studies are `out/work/<slug>.html`, so the host must answer `/work/<slug>` with that file, as GitHub
Pages, Cloudflare Pages and Netlify do.
`/cv.pdf`, `/posters/*` and `/video/*` come along from `public/`.

Safari only plays video from hosts that answer range requests. Check the film in the
Visuals section on an iPhone after the first deploy to a new host.

## Release checklist

- [ ] `npm run check` and `npm run build` clean.
- [ ] Frames recaptured and reviewed (`docs/testing.md`).
- [ ] `public/cv.pdf` is the current CV; `src/content.ts` matches it.
- [ ] Royal Crown Bearings: client OK to show it (see `docs/content.md`).
- [ ] Visuals: Adrian's own clips, pictures and models are in, or the demos stay on purpose.
- [ ] `www` leads to the address without it; `/work/herth-buss` opens by itself and `/work/nope` is a 404.
- [ ] `npm run copy` finds nothing.
- [ ] Version entry in `docs/VERSIONS.md` marks the release.
