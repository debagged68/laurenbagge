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

- `config/site.json` is the artist and global settings source (name, photos, links, homepage composition, labels and metadata). `config/pages.json` is the page registry and editorial source (routes, navigation, metadata, blocks and publication flags). The TypeScript adapter only defines reusable data types.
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
4. Once final domain and approved content are ready, configure `SITE_URL=https://your-domain` and `SITE_READY=true` in Amplify environment variables, publish only completed sections in `config/pages.json`, and redeploy. Environment values are copied into the build's production environment by amplify.yml. Use Amplify's branch access control if review material must be private.
5. Verify the final canonical domain, HTTPS, page metadata, sitemap, structured data, crawler accessibility, real image quality and accessibility. Run Lighthouse on the live site on mobile and desktop; performance and rankings depend on actual content and hosting.

No AWS credentials are needed in the repository. Never commit secrets.

## Working with Codex

Ask Codex to add/edit a page, supply real text and assets, and specify whether to publish it. Changes become Git commits; Amplify can auto-deploy from the connected branch. Review a preview branch before publishing substantial changes.

## Design review

The native **Design preview** dropdown appears above the navigation on every page. It switches between four original visual interpretations of the benchmarks: Lawrence Brownlee (classic editorial), Camille Sherman (modern editorial), Emily Edmonds (portrait and press), and Alexandria Moon (immersive portrait). The Alexandria Moon option uses a cinematic dark-green hero, a large uncropped portrait, light sans-serif typography, quiet neutral editorial sections, and clear links to the artist's biography, schedule, media and professional contact. The Emily Edmonds option prioritises prominent approved photography, a featured verified press quote when available, and separate media, press and contact links. All options use exactly the same editorial content, URLs and server-generated metadata.

- `config/designs.json` is the design registry, with shared defaults, individual design tokens, scoped style declarations, responsive rules and section visibility/order. Add a theme object here; no React or CSS edits are required to add a design using current components.
- `scripts/generate-designs.mjs` validates configuration and generates the stylesheet and brand icon at build time. `npm run dev`, `npm run typecheck` and `npm run build` automatically run the generator. Do not edit or commit generated files.
- The selection updates the entire page instantly, persists in browser storage between pages/reloads, and adds no third-party scripts or alternative indexed routes.
- To settle on a design for launch, set `defaultDesign` to the selected ID and `showPicker` to false. Without the picker, saved preview preferences are ignored and the chosen design is rendered by default.

## Configuration-driven composition

| File | Responsibility |
|---|---|
| `config/site.json` | Artist identity, global labels, homepage sections and links, SEO defaults, image sizes, brand icon and default inner-page section order |
| `config/pages.json` | Ordered page registry, navigation inclusion, title, description, body blocks, images, per-page section overrides and publication status |
| `config/designs.json` | Design labels/default selection, palette/font tokens, shared and per-design style declarations, responsive layout, hidden homepage sections/links and visual section order |

Homepage sections are declared as an ordered array, with supported types artistHero, pageLinks, featuredQuote and blocks. Each can be configured without editing the renderer; page links refer to existing page slugs. Pages may override sections (heading/content) and contentSections (draft/blocks). Reordering the page/home configuration changes semantic reading order. Keep per-design visual ordering consistent with the keyboard reading order of interactive content. The shared style rules define the baseline design; theme overrides are relative CSS selectors with declarative properties, not code branches conditional on artist or theme. For a genuinely new component or interaction, add a reusable renderer/block type; configuration cannot create arbitrary new functionality.

To add a standard page, insert an object into pages.json, add a homepage link if desired, and use existing block types. To add a design, append a theme object to designs.json with a unique ID, display label, palette/fonts, rules and homepage settings: the generator scopes those rules and the dropdown populates from the same registry. For a content-only change, existing design settings are untouched.

## Art direction and visual quality

Our goal is an exceptional, art-directed opera artist's site, not a generic performer template. Use the four benchmark artists to establish the editorial quality and flow, and create Lauren's own authentic visual identity. The key ingredients are professional portraiture and production photography, refined typography, precise composition, a restrained palette and clear pathways to biography, schedule, recordings, press and bookings. All artwork used in production must be approved and correctly credited. Temporary conceptual artwork is for review only and must never imply that it depicts Lauren or an engagement. Review every design on mobile and desktop with the final imagery before launch. Keep imagery optimised using the existing responsive image pipeline while retaining visual quality.

### Photography source and review
The current preview uses three unaltered, compressed public Instagram photographs from Lauren's account (the headshot dated 24 August 2025 and stage images dated 2 August and 23 April 2026). Each asset has an individual post source in the content configuration. Captions/full-size files were behind sign-in, so photography rights and credits are not yet verified. These are review-only: the renderer suppresses them on the launch build until approved original files and appropriate photographer credits replace them, or their review-only flag is removed after explicit approval. The source files are present in the Git repository for design review; do not assume noindex or the review-only flag makes repository files private. No invented likeness or performance images have been used.
