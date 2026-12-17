import type { MetadataRoute } from 'next';
import { siteReady, pageUrl } from '../lib/site';
export default function robots(): MetadataRoute.Robots {
  // Allow retrieval so crawlers can actually see noindex during review.
  return { rules: { userAgent: '*', allow: '/' }, ...(siteReady ? { sitemap: pageUrl('/sitemap.xml') } : {}) };
}
