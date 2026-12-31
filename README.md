# Lauren Bagge — artist website

A lightweight, original artist website for AWS Amplify Hosting. Next.js 15 App Router, React, TypeScript and plain CSS. An AWS-backed private owner studio manages content and first-party visitor analytics; no CMS subscription; the optional third-party Instagram feed is described below.

## Run locally

Use Node.js 22 and run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For the production build, run `npm run typecheck && npm run build`, then `npm start`.

## Editorial workflow (owner studio + fixed code registry)

- `config/site.json` contains the fixed artist identity, homepage composition, labels and initial content seed. `config/pages.json` is the fixed public page registry (routes, navigation, titles) and initial content seed. Live editorial updates are stored in the owner studio. The TypeScript adapter only defines reusable data types.
- `public/images/` is for approved photographs. Include original dimensions, descriptive alt text and photographer credit; use optimized originals. Never use an unapproved portrait.
- `public/downloads/` is for approved downloadable biographies, headshots, repertoire or press packs.
- Suggest new pages by adding a registry entry. Existing routes use a shared template with accessible text, quotes, schedules, media/download links and photo galleries. Add new block types only when needed. Home can get dedicated editorial sections once the content is confirmed.
- Draft sections are visible in the review build, clearly labelled, and noindexed. In the launch build, fixed navigation and page URLs remain, but unpublished pages contain no private draft content and are noindexed. Review builds are public unless separately protected by Amplify access controls.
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
4. Once final domain and approved content are ready, configure `SITE_URL=https://your-domain` and `SITE_READY=true` in Amplify environment variables, publish only completed sections in the owner studio, and redeploy. Environment values are copied into the build's production environment by amplify.yml. Use Amplify's branch access control if review material must be private.
5. Verify the final canonical domain, HTTPS, page metadata, sitemap, structured data, crawler accessibility, real image quality and accessibility. Run Lighthouse on the live site on mobile and desktop; performance and rankings depend on actual content and hosting.

No AWS credentials are needed in the repository. Never commit secrets.

## Working with Codex

Use the owner studio to edit and publish the content of existing pages immediately. Ask Codex for changes to the fixed page registry, layouts or design options; those changes become Git commits. Amplify can auto-deploy from the connected branch. Review a preview branch before publishing substantial changes.

## Design review

The password-protected Content Manager → **Design** tab publishes one global design for all public visitors, selected from five original visual interpretations: Lawrence Brownlee (classic editorial), Camille Sherman (modern editorial), Emily Edmonds (portrait and press), and Alexandria Moon (immersive portrait). The Alexandria Moon option uses a cinematic dark-green hero, a large uncropped portrait, light sans-serif typography, quiet neutral editorial sections, and clear links to the artist's biography, schedule, media and professional contact. The Emily Edmonds option prioritises prominent approved photography, a featured verified press quote when available, and separate media, press and contact links. The new default Lauren Woodbine design uses a full-width responsive portrait and an oversized two-line name spanning the biography transition, a date-led diary, and the Woodbine/Rhubarb/Fairy Wing/Chocolate Plum digital palette. All options use exactly the same editorial content, URLs and server-generated metadata.

- `config/designs.json` is the design registry, with shared defaults, individual design tokens, scoped style declarations, responsive rules and section visibility/order. Add a theme object here; no React or CSS edits are required to add a design using current components.
- `scripts/generate-designs.mjs` validates configuration and generates the stylesheet and brand icon at build time. `npm run dev`, `npm run typecheck` and `npm run build` automatically run the generator. Do not edit or commit generated files.
- Woodbine is the default whenever no published design is stored. The owner selects a theme and clicks Publish design; the shared DynamoDB PUBLIC partition stores the validated design ID under the reserved key `__site-design`. The public server reads it for every new page load. Existing browser-local preview preferences are ignored, and the public selector is removed. Existing compute-role permissions cover these operations; no new AWS setup is needed.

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

## Owner content manager and traffic analytics

The fixed public route registry, page titles, navigation, and layout are maintained in `config/pages.json`, `config/site.json` and `config/designs.json`. All editable artist descriptions, page paragraphs, engagements, reviews, links and photo metadata are now managed in the owner studio. The JSON content is initial seed/fallback only. Once saved in the shared database, draft and published copies are versioned separately; editing or saving a draft does not change published content. Pages, including empty pages, retain their fixed URL and navigation; unpublished inner pages are noindexed and show no draft content on the live build. The owner route never appears in public navigation.

### AWS setup (one time)

This is deliberately a separate database and private image bucket, not the TrumpThatQuote production data. Both branches share these resources. Deploy the provided `infrastructure/owner-studio.yml` CloudFormation stack in your chosen AWS region. It creates a retained, encrypted on-demand DynamoDB table with TTL and point-in-time recovery, private encrypted S3 photo bucket, and separate Amplify SSR compute roles (public read/analytics, owner editing/analytics/auth). AWS resources may incur charges; configure a budget and retention review. Do not reuse the game table or game owner credentials.

1. Create a strong, unique owner password. In a local shell with AWS CLI already authenticated, use:
   ```bash
   read -rs -p "Owner password (16+ characters): " OWNER_PASSWORD; echo
   printf '%s' "$OWNER_PASSWORD" | node scripts/create-owner-secret.mjs | aws secretsmanager create-secret --name laurenbagge-owner --secret-string file:///dev/stdin --region eu-west-2
   unset OWNER_PASSWORD
   ```
   Use the returned secret ARN as the CloudFormation `OwnerSecretArn` parameter. Alternatively run the helper locally and save its JSON in Secrets Manager through AWS Console. Never put the password, session secret or AWS access keys in GitHub, Amplify build variables, or browser code. Secret rotation requires a new hash/session secret; existing sessions revalidate against the latest secret within one minute.
2. Create the CloudFormation stack, acknowledge IAM resource creation, and note the stack outputs. Attach the public compute role to the production `main` branch in Amplify Hosting; attach the owner compute role to the `content-manager` branch. Use the branch-level SSR compute role setting, not just the build/service role. The roles intentionally do not grant public writes to content or reads of the owner secret.
3. In Amplify, connect/deploy `content-manager` as a second branch of the same app. Set these branch environment overrides:

   | Variable | main | content-manager |
   |---|---|---|
   | CMS_TABLE | stack table output | same |
   | CMS_BUCKET | stack bucket output | same |
   | CMS_AWS_REGION | stack region | same |
   | CMS_OWNER_ENABLED | false | true |
   | CMS_OWNER_SECRET_ARN | leave empty | secret ARN |
   | CMS_ANALYTICS_ENABLED | true | false |
   | CMS_PUBLIC_URL | optional | HTTPS public domain |
   | CMS_CONTACT_TOPIC_ARN | ContactTopicArn stack output | leave empty |
   | SITE_READY | existing launch decision | false |
   | SITE_URL | canonical public domain | optional |

   The build spec passes only named resource identifiers and flags to Next.js. The compute role supplies temporary AWS credentials at runtime. No secrets are written into deployment artifacts. The owner branch redirects its public page routes to `/content-manager`; the public branch returns 404 for that route and denies owner API access. The owner site uses an eight-hour signed, secure, HttpOnly, SameSite cookie, server-side checks on every owner request, and a shared login-attempt threshold. You may additionally enable Amplify branch access control; it does not replace application authentication.
4. Redeploy both branches. Open the owner branch URL, enter the owner password and check Overview and Edit content. Save a draft and verify it does not change the public site; publish it and reload the public page. Upload and approve a photograph with its actual credit, test that a draft-only upload cannot be read on the public branch. Verify the title/navigation are consistent across all five styles.
5. On the public branch, open a URL with `?utm_source=instagram&utm_campaign=launch`, navigate to Contact, and click an approved contact link. Verify the owner dashboard records the source, pages, and click channel. Do not fabricate WhatsApp or email details: the owner supplies only approved professional destinations. Use `https://wa.me/<international-number-without-plus>`, `mailto:name@example.com`, or real HTTPS social-profile URLs. If no contact destinations are configured, they are not rendered. Roll the content-manager branch forward with main after future changes.

### Attribution and interpretation

The tracker is first-party with no analytics cookies or persistent browser identifiers. One randomly identified in-memory browser document is one observed visit; client navigations retain its source. Reloads/new tabs can be counted separately, and tracking is best effort for visitors with JavaScript enabled; Do Not Track/Global Privacy Control and common bot user agents are excluded. Direct/unknown is used where referrers or campaign tags are absent. Only a validated domain/tag is stored, not full URLs, IP addresses or form contents. Use campaign URLs in social bios/posts, press coverage and outreach to distinguish them (for example `?utm_source=instagram&utm_campaign=recital`). The dashboard shows site visits, page views, Contact page counts, email/WhatsApp/social clicks, rates, source, campaign, landing pages and pages by source over 7, 30 or 90 days. Clicks indicate intent, not actual messages or bookings. Events are deduplicated by random event ID, expire after 90 days (DynamoDB TTL deletion is asynchronous), and analytics is disabled on the owner branch. Use Amplify/WAF rate rules if public event abuse or bot traffic becomes significant. Review the privacy/analytics notice and hosting log retention before launch. The aggregation uses UTC days and counts visits observed during the selected calendar-day window.

When AWS settings are absent, the existing review site continues with seed JSON and analytics disabled; a missing configured backend is an error, not a fabricated zero count. No actual cloud resources have been created by the code itself.

### Existing AWS stack: enable the new enquiry form
Update the **existing** CloudFormation stack using the current `infrastructure/owner-studio.yml` (do not create a second content table or bucket). Use the actual existing stack name and region, select “use existing parameter value” for OwnerSecretArn and confirm ContactNotificationEmail is the owner's approved professional address (initially laurenbagge@gmail.com). The update adds the SNS topic and scoped enquiry permissions to the existing compute roles. Confirm the SNS subscription in that inbox, then copy ContactTopicArn from the stack Outputs into the main branch's CMS_CONTACT_TOPIC_ARN environment variable. Redeploy both branches. A submission is stored in the private owner Enquiries tab for up to 180 days; the notification email contains a reference only, not the person's details. The owner can reply by email from the inbox. If notifications fail, the enquiry remains stored. Analytics records successful submissions separately from link clicks; those events contain no enquiry fields. Test a real enquiry end to end before launch. The public Contact page also displays the owner-editable professional address (changing the notification recipient requires updating and confirming the SNS subscription separately).

### Instagram carousel
The shared footer uses only the live Elfsight Instagram carousel; the old Photos-record carousel is no longer rendered. The public widget ID and style overrides are in `config/site.json` (`instagramCarousel`). The host styles the open shadow root to remove duplicate account statistics and card chrome while retaining post navigation, image accessibility and Elfsight's provider attribution. No content is copied from the widget, and no Instagram password or API token is stored in the repo or AWS. Visitors can enable the feed and remember their choice in their browser. They can withdraw it using Privacy & analytics. **Automatic loading:** ask Elfsight Support to disable the visitor-counting cookie `elfsight_viewed_recently` for the owner's account. Only after confirmation, set `instagramCarousel.widgetCookiesDisabled` to `true` and redeploy; this defaults the feed on without requiring a click, unless the visitor has opted out. The first-party profile link is tracked; interactions within the widget are not guaranteed to appear in owner analytics. The carousel advances automatically every four seconds while visible, pauses during hover or keyboard focus, and provides a pause control and reduced-motion support. Manage Instagram authorisation and plan limits at Elfsight. Instagram-sourced photographs retain their CMS credit and post link but omit visible duplicate credit captions; photographs from other sources retain their credit.

**Troubleshooting a failed submission:** If the visitor sees ‘The message could not be saved’, inspect the main branch’s SSR CloudWatch logs for `[contact] Rate-limit update failed` or `[contact] Enquiry write failed`. Only the error class is logged, not the message or email address. An `AccessDeniedException` usually means the deployed public compute role lacks the `CONTACT_RATE` UpdateItem or `CONTACT` PutItem grant. Update the existing stack with the current template; confirm its public and owner role outputs still match the corresponding Amplify branch roles. Do not broaden the public role to read the private enquiries partition.
