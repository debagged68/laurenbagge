import type { Metadata } from 'next';
import { artist, type Photo } from '../content/site';
import { pageUrl, siteReady } from './site';

export function pageMetadata(title: string, description: string, path: string, published = true, image?: Photo): Metadata {
  const index = siteReady && published;
  const photo = image ?? artist.socialImage ?? undefined;
  const socialImage = photo && pageUrl(photo.src);
  return {
    title,
    description,
    alternates: index ? { canonical: pageUrl(path) } : undefined,
    robots: { index, follow: index, googleBot: { index, follow: index, 'max-image-preview': 'large' } },
    openGraph: {
      type: 'website', locale: 'en_GB', siteName: artist.name, title: title === artist.name ? title : `${title} | ${artist.name}`,
      description, url: pageUrl(path),
      ...(socialImage && photo ? { images: [{ url: socialImage, width: photo.width, height: photo.height, alt: photo.alt }] } : {})
    },
    twitter: { card: socialImage ? 'summary_large_image' : 'summary', title, description, ...(socialImage ? { images: [socialImage] } : {}) }
  };
}
