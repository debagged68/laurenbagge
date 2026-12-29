import type { MetadataRoute } from 'next';
import { publicContent } from '../lib/cms/public';
import { siteReady, pageUrl } from '../lib/site';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteReady) return [];
  const { pages } = await publicContent();
  return ['/', ...pages.filter(page => page.published || page.slug === "contact").map(page => '/' + page.slug)].map(path => ({ url: pageUrl(path)! }));
}
