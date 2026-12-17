import { artist, pages, type Photo } from '../content/site';

const configuredUrl = process.env.SITE_URL?.trim();
function canonicalBase() {
  if (!configuredUrl) return undefined;
  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be a canonical HTTPS origin, such as https://example.com');
  }
  return url.origin;
}
export const siteUrl = canonicalBase();
export const siteReady = process.env.SITE_READY === 'true' && !!siteUrl;
if (process.env.SITE_READY === 'true' && !siteUrl) throw new Error('Set SITE_URL before enabling SITE_READY.');
export const visiblePages = pages.filter(page => !siteReady || page.published);
export function visiblePhoto(photo?: Photo | null) { return photo && (!siteReady || !photo.reviewOnly) ? photo : undefined; }
export const pageUrl = (path: string) => siteUrl ? new URL(path, siteUrl).href : undefined;

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: artist.name,
    jobTitle: artist.profession,
    url: siteUrl,
    ...(visiblePhoto(artist.hero) ? { image: pageUrl(artist.hero!.src) } : {}),
    ...(artist.links.length ? { sameAs: artist.links.map(link => link.url) } : {})
  };
}
