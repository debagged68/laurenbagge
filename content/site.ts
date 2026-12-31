/**
 * Editorial source of truth. Change content here through Codex, not in layouts.
 * Only factual, approved copy and assets may be marked published.
 */
export type Photo = {
  src: string; alt: string; width: number; height: number; subjectTitle?: string; credit?: string; caption?: string; sourceUrl?: string; sourceLabel?: string; licenseUrl?: string; licenseLabel?: string; reviewOnly?: boolean;
};
export type TextBlock = { type: 'text'; heading?: string; paragraphs: string[] };
export type PhotoBlock = { type: 'photo'; image: Photo; caption?: string };
export type LinkBlock = { type: 'links'; heading?: string; items: { label: string; url: string; description?: string }[] };
export type EventBlock = {
  type: 'events'; heading?: string;
  items: { title: string; date: string; endDate?: string; dateLabel: string; venue: string; location: string; role?: string; url?: string; startTime?: string; endTime?: string; description?: string; image?: Photo; useVenuePhoto?: boolean }[];
};
export type QuoteBlock = { type: 'quote'; quote: string; attribution: string; url?: string };
export type GalleryBlock = { type: 'gallery'; images: Photo[] };
export type Block = TextBlock | PhotoBlock | LinkBlock | EventBlock | QuoteBlock | GalleryBlock;
export type Page = {
  slug: string; label: string; title: string; description: string;
  published: boolean; navigation?: boolean; subtitle?: string; intro?: string; image?: Photo; blocks: Block[];
  sections?: PageSection[]; contentSections?: ContentSection[]; showHeaderPhoto?: boolean; hideMediaBlocks?: boolean; layout?: "diary" | "mediaCarousel" | "biography";
};

export type PageSection = 'heading' | 'content';
export type ContentSection = 'draft' | 'blocks';
export type HomeSection =
  | { id: string; type: 'artistHero'; ctaPage?: string; showContactAction?: boolean }
  | { id: string; type: 'pageLinks'; label: string; links: { page: string; role?: string }[] }
  | { id: string; type: 'featuredQuote'; sourcePage: string }
  | { id: string; type: 'blocks'; blocks: Block[] }
  | { id: string; type: 'biographyPreview' | 'schedulePreview'; sourcePage: string; heading: string; linkLabel: string; imageSourcePage?: string; showContactAction?: boolean }
  | { id: string; type: 'pageGallery'; sourcePage: string; heading: string; linkLabel: string };

type SiteConfig = {
  artist: {
    nameParts: string[]; profession: string; description: string; homeIntro: string;
    hero: Photo | null; socialImage: Photo | null; contactEmail: string; links: { label: string; url: string }[];
  };
  language: string; socialLocale: string; titleSeparator: string; headerBrandSuffix?: string;
  imageSizes: { default: string; home: string; pageHeading: string; photo: string; gallery: string };
  brandIcon: { background: string; foreground: string; accent: string; fontFamily: string };
  labels: {
    skip: string; navigation: string; home: string; privacy: string; disableAnalytics: string; enableAnalytics: string; analyticsBrowserPreference: string; draftSite: string; draftTitle: string;
    draftText: string; returnHome: string; notFoundTitle: string; notFoundText: string;
    photographyCredit: string; schedulePhotoTreatment: string; viewPhotoSource: string; viewPhotoAttribution: string; scheduleImageSources: string; performanceDetails: string; imageReview: string; instagramPhotoLink: string; scrollToBio: string;
  };
  contactAction: { page: string; label: string; context: string };
  mediaCarousel: { heading: string; trackLabel: string; viewPhotoLabel: string; previousLabel: string; nextLabel: string; imageSizes: string; autoScrollMs: number };
  instagramCarousel: { excludedPaths: string[]; profileUrl: string; heading: string; profileLabel: string; widgetId?: string; widgetCookiesDisabled: boolean; autoScrollMs: number; pauseLabel: string; playLabel: string; widgetCss: string[]; enableLiveLabel: string; enableCookieFreeLabel: string; disableLiveLabel: string; liveLoadingLabel: string; liveUnavailableLabel: string };
  home: { seo: { title?: string; description?: string }; sections: HomeSection[] };
  pageDefaults: { sections: PageSection[]; contentSections: ContentSection[] };
};

import siteData from '../config/site.json';
import pageData from '../config/pages.json';

export const siteConfig = siteData as SiteConfig;
export const artist = {
  ...siteConfig.artist,
  name: siteConfig.artist.nameParts.join(' ')
};
export const pages = pageData as Page[];
export const labels = siteConfig.labels;
