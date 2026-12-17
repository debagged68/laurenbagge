# Lauren Bagge — artist website

A lightweight, original artist website for AWS Amplify Hosting. Next.js 15 App Router, React, TypeScript and plain CSS. No database, CMS subscription, client-side application shell, third-party trackers, or placeholder biographies.

## Run locally

Use Node.js 22 and run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For the production build, run `npm run typecheck && npm run build`, then `npm start`.

## Editorial workflow (Codex as CMS)

- `content/site.ts` is the typed editorial source: artist identity, verified links, hero and social images, page registry, page content and publication flags.
- `public/images/` is for approved photographs. Include original dimensions, descriptive alt text and photographer credit; use optimized originals. Never use an unapproved portrait.
- `public/downloads/` is for approved downloadable biographies, headshots, repertoire or press packs.
- Suggest new pages by adding a registry entry. Existing routes use a shared template with accessible text, quotes, schedules, media/download links and photo galleries. Add new block types only when needed. Home can get dedicated editorial sections once the content is confirmed.
- Draft sections are visible in the review build, clearly labelled, and noindexed. In the launch build, unpublished sections disappear from navigation and return 404 directly. Review builds are public unless separately protected by Amplify access controls.
- Proposed pages: Biography, Schedule, Repertoire, Media, Photos, Press, Contact. These are suggestions, not a final navigation commitment.
- Do not invent voice type, roles, affiliations, dates, reviews, recordings, representation, contact details, social profiles or image credits.

## Design standards

The Lawrence Brownlee site (Unison Media) provides the editorial benchmark, not a visual template. The design here is distinct: warm ivory, deep green, restrained copper accents, editorial serif headings, mobile-first readable layouts and a shared header/footer. No borrowed images or copy. Future pages should keep the artist and the information casting professionals need front and centre.

Prioritise the casting journey: a concise biography, current engagements, repertoire, direct links to performance recordings, downloadable approved press materials and a clear professional contact route. Avoid autoplay, background video, gratuitous animation, popups, embedded social feeds and oversized libraries.

## SEO and discovery

- App Router server components render HTML; stable content is pre-rendered on the server at build time for speed. The hosting build remains Next.js SSR-capable rather than a static export, so future dynamic routes can render on request.
- Page-specific HTML titles/descriptions, semantic headings, alt text, Open Graph/Twitter metadata, canonical URLs, robots.txt and an XML sitemap for live pages.
- Person schema on the published homepage. Add other accurate structured data only when supported by visible, verified editorial content.
- Crawlable HTML links, descriptive media captions and recording metadata are good foundations for search and generative discovery. No promise of ranking or AI citation.
- System fonts and responsive Next Image with reserved dimensions, local image sources, minimal client-side JavaScript.

## AWS Amplify Hosting

1. In Amplify, create an app and connect GitHub repository `debagged68/laurenbagge`, branch `main`.
2. Confirm Next.js SSR/Hosting Compute, with a suitable service role and the Node.js 22 build runtime. Amplify reads `amplify.yml` from root; output is `.next` (not `out`).
3. Deploy the review site. Keep `SITE_READY=false` (default); leave `SITE_URL` empty until a domain is confirmed. The site emits noindex and an empty sitemap during review.
4. Once final domain and approved content are ready, configure `SITE_URL=https://your-domain` and `SITE_READY=true` in Amplify environment variables, publish only completed sections in `content/site.ts`, and redeploy. Environment values are copied into the build's production environment by amplify.yml. Use Amplify's branch access control if review material must be private.
5. Verify the final canonical domain, HTTPS, page metadata, sitemap, structured data, crawler accessibility, real image quality and accessibility. Run Lighthouse on the live site on mobile and desktop; performance and rankings depend on actual content and hosting.

No AWS credentials are needed in the repository. Never commit secrets.

## Working with Codex

Ask Codex to add/edit a page, supply real text and assets, and specify whether to publish it. Changes become Git commits; Amplify can auto-deploy from the connected branch. Review a preview branch before publishing substantial changes.
