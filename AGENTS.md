# Repository instructions

- This is Lauren Bagge's personal artist website. Follow README and keep the fixed JSON site/page registry authoritative for structure, and the owner studio authoritative for live editorial content.
- Preserve the original quiet, editorial visual system, reusable server-rendered page layouts, meaningful heading hierarchy, responsive image treatment and keyboard access.
- Default to server components; avoid client components, new packages and third-party scripts unless a feature genuinely requires them.
- Do not invent facts about Lauren or reuse another artist's copy, images, branding or exact interface. Use supplied approved material, confirm rights/credits and don't expose private contact details.
- Keep draft pages unpublished; SITE_READY controls indexing at launch. Never treat noindex as confidentiality.
- Add page-specific metadata and meaningful alt text. Use truthful visible content for schema markup; local assets should be optimized and credited.
- Keep Amplify SSR configuration and the npm lockfile in sync. Run npm ci, npm run typecheck and npm run build before handing off changes.
- The design preview alternatives share all editorial data and routes. Keep all designs working for each new content block; scope alternative styles to the root data-design attribute. Use config/designs.json to register options and choose a final default; never copy a reference site's exact appearance.
- Configuration is authoritative for fixed structures: do not hardcode artist names, page slugs, labels, content, design IDs, theme-specific branches, colours or fonts in renderers. Edit config/site.json, config/pages.json and config/designs.json for structure/design; use the content manager for live editable content. Generated CSS/icon files are not source files. Use reusable semantic components for new functionality.

## Non-negotiable art direction

The primary objective is exceptional visual design and craft: this must feel like a professionally art-directed classical singer's portfolio, not a generic CMS template. The Lawrence Brownlee, Camille Sherman and Emily Edmonds sites are the benchmark for editorial hierarchy, photographic impact, generous breathing room and professional pathways. Study their approach closely and produce original, distinct visual interpretations for Lauren; never reuse another artist's exact interface, photography, typography artwork, copy, or professional details.

- Photography is the principal visual material: use Lauren's approved high-resolution portraits and production shots, retain their intended framing and credits, and choose art-directed crops that work at every breakpoint. Do not fabricate a portrait of Lauren or pass temporary imagery off as her performance.
- Treat each design as a coherent visual system, not a mere recolour: typography, image placement, composition, spacing, navigation and page hierarchy should reinforce the selected artistic direction. Keep all design decisions in the configuration JSON; a genuinely novel interaction may use a reusable component.
- Curate rather than decorate: a strong focal point, thoughtful type scale, controlled palette, consistent alignment, meaningful negative space and restrained motion. Avoid unnecessary cards, generic stock imagery, visual noise, filler text and repetitive headings.
- Keep biography, repertoire, dates, recordings, press materials and professional enquiries easy to discover. A strong editorial experience never compromises keyboard access, mobile usability, image quality, performance or search discovery.
- For each substantive design change, visually review the actual rendered pages on desktop and mobile, including with real photography once supplied. Check focal points, crop, legibility, spacing, visual balance and whether the design looks intentionally composed. Only publish approved content and imagery.

## Owner studio
- Public registry/navigation/titles and theme config remain code-owned. `lib/cms/model.ts` defines the owner-editable data boundary; `config` editorial values are only initial seed content. Never add editable route titles/slugs to the studio.
- Keep draft and published content separate, validate and version edits server-side, and require owner authentication on every write/upload/analytics dashboard. Use the private shared AWS DynamoDB/S3 resources and separate Amplify compute roles; never commit passwords, secrets or AWS credentials.
- Preserve first-party cookieless analytics: only allowed event types, fixed public paths, referral domain/campaign tags and ephemeral visit IDs. Do not record full referrer URLs, personal information, or claim outbound clicks are confirmed enquiries. Never mix game analytics with Lauren's.
