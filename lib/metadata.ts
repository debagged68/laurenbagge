import type { Metadata } from 'next';
import { artist, siteConfig, type Photo } from '../content/site';
import { pageUrl, siteReady, visiblePhoto } from './site';

export function pageMetadata(title: string, description: string, path: string, published = true, image?: Photo, absoluteTitle?: string, fallbackImage?: Photo | null): Metadata {
  const index = siteReady && published;
  const socialTitle = absoluteTitle ?? (title === artist.name ? title : [title, artist.name].join(siteConfig.titleSeparator));
  const photo = visiblePhoto(image) ?? visiblePhoto(fallbackImage ?? artist.socialImage);
  const socialImage = photo && pageUrl(photo.src);
  return {
    title,
    description,
    alternates: index ? { canonical: pageUrl(path) } : undefined,
    robots: { index, follow: index, googleBot: { index, follow: index, 'max-image-preview': 'large' } },
    openGraph: {
      type: 'website', locale: siteConfig.socialLocale, siteName: artist.name, title: socialTitle,
      description, url: pageUrl(path),
      ...(socialImage && photo ? { images: [{ url: socialImage, width: photo.width, height: photo.height, alt: photo.alt }] } : {})
    },
    twitter: { card: socialImage ? 'summary_large_image' : 'summary', title: socialTitle, description, ...(socialImage ? { images: [socialImage] } : {}) }
  };
}
