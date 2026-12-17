import type { MetadataRoute } from 'next';
import { pages } from '../content/site';
import { siteReady, pageUrl } from '../lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteReady) return [];
  return ['/', ...pages.filter(page => page.published).map(page => '/' + page.slug)]
    .map(path => ({ url: pageUrl(path)! }));
}
