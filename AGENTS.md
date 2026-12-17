# Repository instructions

- This is Lauren Bagge's personal artist website. Follow README and keep the JSON content registry in config/site.json and config/pages.json authoritative.
- Preserve the original quiet, editorial visual system, reusable server-rendered page layouts, meaningful heading hierarchy, responsive image treatment and keyboard access.
- Default to server components; avoid client components, new packages and third-party scripts unless a feature genuinely requires them.
- Do not invent facts about Lauren or reuse another artist's copy, images, branding or exact interface. Use supplied approved material, confirm rights/credits and don't expose private contact details.
- Keep draft pages unpublished; SITE_READY controls indexing at launch. Never treat noindex as confidentiality.
- Add page-specific metadata and meaningful alt text. Use truthful visible content for schema markup; local assets should be optimized and credited.
- Keep Amplify SSR configuration and the npm lockfile in sync. Run npm ci, npm run typecheck and npm run build before handing off changes.
- The design preview alternatives share all editorial data and routes. Keep all designs working for each new content block; scope alternative styles to the root data-design attribute. Use config/designs.json to register options and choose a final default; never copy a reference site's exact appearance.
- Configuration is authoritative: do not hardcode artist names, page slugs, labels, content, design IDs, theme-specific branches, colours or fonts in renderers. Edit config/site.json, config/pages.json and config/designs.json. Generated CSS/icon files are not source files. Use reusable semantic components for new functionality.
