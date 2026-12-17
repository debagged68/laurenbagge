/**
 * Editorial source of truth. Change content here through Codex, not in layouts.
 * Only factual, approved copy and assets may be marked published.
 */
export type Photo = {
  src: string; alt: string; width: number; height: number; credit?: string;
};
export type TextBlock = { type: 'text'; heading?: string; paragraphs: string[] };
export type PhotoBlock = { type: 'photo'; image: Photo; caption?: string };
export type LinkBlock = { type: 'links'; heading?: string; items: { label: string; url: string; description?: string }[] };
export type EventBlock = {
  type: 'events'; heading?: string;
  items: { title: string; date: string; endDate?: string; dateLabel: string; venue: string; location: string; role?: string; url?: string }[];
};
export type QuoteBlock = { type: 'quote'; quote: string; attribution: string; url?: string };
export type GalleryBlock = { type: 'gallery'; images: Photo[] };
export type Block = TextBlock | PhotoBlock | LinkBlock | EventBlock | QuoteBlock | GalleryBlock;
export type Page = {
  slug: string; label: string; title: string; description: string;
  published: boolean; intro?: string; image?: Photo; blocks: Block[];
};
export const artist = {
  name: 'Lauren Bagge',
  profession: 'Opera singer',
  description: 'The website of Lauren Bagge, opera singer.',
  homeIntro: '',
  hero: null as Photo | null,
  socialImage: null as Photo | null,
  links: [] as { label: string; url: string }[]
};

// Suggested sections, not yet approved for publication or necessarily final.
export const pages: Page[] = [
  { slug: 'biography', label: 'Biography', title: 'Biography', description: 'Biography of Lauren Bagge.', published: false, blocks: [] },
  { slug: 'schedule', label: 'Schedule', title: 'Schedule', description: 'Upcoming performances and engagements.', published: false, blocks: [] },
  { slug: 'repertoire', label: 'Repertoire', title: 'Repertoire', description: 'Operatic and concert repertoire.', published: false, blocks: [] },
  { slug: 'media', label: 'Media', title: 'Media', description: 'Performance recordings and video.', published: false, blocks: [] },
  { slug: 'photos', label: 'Photos', title: 'Photos', description: 'Artist and performance photography.', published: false, blocks: [] },
  { slug: 'press', label: 'Press', title: 'Press', description: 'Press coverage and artist materials.', published: false, blocks: [] },
  { slug: 'contact', label: 'Contact', title: 'Contact', description: 'Professional enquiries and bookings.', published: false, blocks: [] }
];
