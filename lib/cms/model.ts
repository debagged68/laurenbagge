import { artist, pages, type Block, type Photo } from '../../content/site';

export type LinkItem = { label: string; url: string };
export type HomeContent = {
  description: string; homeIntro: string; hero: Photo | null; socialImage: Photo | null; biographyPhoto?: Photo | null;
  links: LinkItem[]; contactLinks: LinkItem[]; contactEmail: string;
};
export type PageContent = { description: string; subtitle?: string; intro: string; image: Photo | null; blocks: Block[] };
export type EditableContent = HomeContent | PageContent;
export type ContentRecord = { key: string; version: number; draft: EditableContent; published: EditableContent | null; updatedAt?: string; publishedAt?: string; previewSeedHero?: boolean };
export const contentKeys = ['home', ...pages.map(p => p.slug)];
export const isContentKey = (key: string) => contentKeys.includes(key);
export const seedHome: HomeContent = {
  description: artist.description, homeIntro: artist.homeIntro, hero: artist.hero, socialImage: artist.socialImage, links: artist.links, contactLinks: [], contactEmail: artist.contactEmail
};
export const seedPage = (key: string): PageContent => {
  const p = pages.find(p => p.slug === key);
  if (!p) throw new Error('Unknown page');
  return { description: p.description, subtitle: p.subtitle, intro: p.intro ?? '', image: p.image ?? null, blocks: p.blocks };
};
export function seedRecord(key: string): ContentRecord {
  const draft = key === 'home' ? seedHome : seedPage(key);
  // Existing review photographs are never silently promoted to published material.
  const published = key === 'home' ? { ...seedHome, hero: null, socialImage: null } : null;
  return { key, version: 0, draft, published };
}
export const mediaId = /^[a-f0-9]{32}\.(?:jpg|png|webp)$/;
export function isMediaPath(value: string) { return value.startsWith('/api/media/') && mediaId.test(value.slice('/api/media/'.length)); }

const obj = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Invalid content object.');
  return v as Record<string, unknown>;
};
const string = (v: unknown, max = 2000): string => {
  if (typeof v !== 'string' || v.length > max) throw new Error('Invalid or excessively long text.');
  return v.trim();
};
const multiline = (v: unknown, max: number): string => {
  if (typeof v !== 'string' || v.length > max) throw new Error('Invalid or excessively long text.');
  return v.replace(/\r\n?/g, '\n');
};
const opt = (v: unknown, max = 2000) => v === undefined || v === null || v === '' ? undefined : string(v, max);
const list = <T>(v: unknown, max: number, parse: (v: unknown) => T): T[] => {
  if (!Array.isArray(v) || v.length > max) throw new Error('Too many or invalid content items.');
  return v.map(parse);
};
export function safeLink(value: unknown, contact = false): string {
  const s = string(value, 1024);
  if (contact && /^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(s)) return s;
  const url = new URL(s);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Links must use HTTPS or an email address.');
  return url.href;
}
export function validateEmail(value: unknown): string {
  const v = string(value, 254);
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v)) throw new Error('Enter a valid contact email.');
  return v;
}
function links(v: unknown, contact = false): LinkItem[] {
  return list(v, 24, x => { const a = obj(x); return { label: string(a.label, 100), url: safeLink(a.url, contact) }; });
}
function photo(v: unknown): Photo {
  const a = obj(v); const src = string(a.src, 300);
  if (!isMediaPath(src) && !/^\/images\/[a-zA-Z0-9/_-]+\.(?:jpg|jpeg|png|webp)$/.test(src)) throw new Error('Upload an image or use an existing local image.');
  const width = Number(a.width), height = Number(a.height);
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 || width > 12000 || height > 12000) throw new Error('Invalid image dimensions.');
  const alt = string(a.alt, 300);
  if (!alt) throw new Error('Every image needs descriptive alternative text.');
  const credit = opt(a.credit, 300), reviewOnly = a.reviewOnly === true;
  if (!reviewOnly && !credit) throw new Error('Approved images need a photographer credit (or an explicit rights/credit statement).');
  return { src, alt, width, height, subjectTitle: opt(a.subjectTitle, 150), credit, caption: opt(a.caption, 1000), reviewOnly,
    sourceUrl: a.sourceUrl ? safeLink(a.sourceUrl) : undefined, sourceLabel: opt(a.sourceLabel, 100), licenseUrl: a.licenseUrl ? safeLink(a.licenseUrl) : undefined, licenseLabel: opt(a.licenseLabel, 100) };
}
function validDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
}
export const MEDIA_LIMIT = 30;
export function mediaPhotos(c: { image?: Photo | null; blocks: Block[] }): Photo[] {
  return [...(c.image?.src ? [c.image] : []), ...c.blocks.flatMap(b => b.type === "photo" && b.image.src ? [{...b.image, caption: b.caption || b.image.caption}] : b.type === "gallery" ? b.images.filter(p=>p.src) : [])];
}
function block(v: unknown): Block {
  const a = obj(v);
  switch (a.type) {
    case 'text': return { type: 'text', heading: opt(a.heading, 150), paragraphs: list(a.paragraphs, 30, p => multiline(p, 12000)) };
    case 'photo': return { type: 'photo', image: photo(a.image), caption: opt(a.caption, 1000) };
    case 'gallery': return { type: 'gallery', images: list(a.images, 30, photo) };
    case 'quote': return { type: 'quote', quote: string(a.quote, 3000), attribution: string(a.attribution, 300), url: a.url ? safeLink(a.url) : undefined };
    case 'links': return { type: 'links', heading: opt(a.heading, 150), items: list(a.items, 30, x => { const i = obj(x); return { label: string(i.label, 150), url: safeLink(i.url, true), description: opt(i.description, 2000) }; }) };
    case 'events': return { type: 'events', heading: opt(a.heading, 150), items: list(a.items, 50, x => {
      const i = obj(x); const date = string(i.date, 20);
      if (!validDate(date)) throw new Error('Use a valid event date.');
      const endDate = opt(i.endDate, 20);
      if (endDate && (!validDate(endDate) || endDate < date)) throw new Error('End date must be a valid date on or after the event date.');
      return { title: string(i.title, 200), date, endDate, dateLabel: string(i.dateLabel, 100), venue: string(i.venue, 200), location: string(i.location, 200), role: opt(i.role, 200), startTime: opt(i.startTime, 10), endTime: opt(i.endTime, 10), description: opt(i.description, 4000), image: i.image ? photo(i.image) : undefined, useVenuePhoto: i.useVenuePhoto === false ? false : undefined, url: i.url ? safeLink(i.url) : undefined };
    }) };
    default: throw new Error('Unknown content block.');
  }
}
export function validateContent(key: string, value: unknown): EditableContent {
  if (!isContentKey(key)) throw new Error('Unknown page.');
  const a = obj(value);
  const result: EditableContent = key === 'home' ? {
    description: string(a.description, 500), homeIntro: string(a.homeIntro, 12000),
    hero: a.hero ? photo(a.hero) : null, socialImage: a.socialImage ? photo(a.socialImage) : null,
    biographyPhoto: a.biographyPhoto === undefined ? undefined : a.biographyPhoto === null ? null : photo(a.biographyPhoto),
    links: links(a.links), contactLinks: links(a.contactLinks, true), contactEmail: a.contactEmail === undefined ? seedHome.contactEmail : validateEmail(a.contactEmail)
  } : {
    description: string(a.description, 500), subtitle: a.subtitle == null ? undefined : string(a.subtitle, 150), intro: multiline(a.intro, 12000),
    image: a.image ? photo(a.image) : null, blocks: list(a.blocks, 40, block)
  };
  if (pages.find(p=>p.slug===key)?.layout === 'mediaCarousel' && !('hero' in result) && contentPhotos(result).length > MEDIA_LIMIT) throw new Error('Media can contain a maximum of 30 photographs.');
  if (JSON.stringify(result).length > 130000) throw new Error('Page content is too large. Split long text or remove blocks.');
  return result;
}
export function contentPhotos(c: EditableContent): Photo[] {
  if ('hero' in c) return [c.hero, c.socialImage, c.biographyPhoto].filter((p): p is Photo => !!p);
  return [...(c.image ? [c.image] : []), ...c.blocks.flatMap(b => b.type === 'photo' ? [b.image] : b.type === 'gallery' ? b.images : b.type === 'events' ? b.items.flatMap(i => i.image ? [i.image] : []) : [])];
}
export const canPublish = (c: EditableContent) => !contentPhotos(c).some(p => p.reviewOnly);

// Home copy can be published without promoting unapproved photographs.
export function publishHome(draft: HomeContent, previous: HomeContent | null) {
  const retainApproved = (photo: Photo | null, old?: Photo | null) =>
    photo?.reviewOnly ? (old && !old.reviewOnly ? old : null) : photo;
  const hero = retainApproved(draft.hero, previous?.hero);
  const socialImage = retainApproved(draft.socialImage, previous?.socialImage);
  const biographyPhoto = draft.biographyPhoto?.reviewOnly ? previous?.biographyPhoto : draft.biographyPhoto;
  return {
    published: { ...draft, hero, socialImage, biographyPhoto },
    previewSeedHero: !hero && !!draft.hero?.reviewOnly && draft.hero.src === seedHome.hero?.src
  };
}
