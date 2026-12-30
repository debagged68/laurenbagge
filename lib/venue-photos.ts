import catalogue from '../config/venue-photos.json';
import type { EventBlock, Photo } from '../content/site';

const normalize = (name: string) => name.trim().toLowerCase().replace(/[,.]/g, '').replace(/\s+/g, ' ');
type Event = EventBlock['items'][number];

export function suggestedVenuePhoto(event: Pick<Event, 'title' | 'venue' | 'location' | 'role'>): Photo | undefined {
  const names = [event.venue, event.location, [event.venue,event.location].filter(Boolean).join(', ')].map(normalize);
  const matches = catalogue.filter(entry =>
    entry.names.some(name => names.includes(normalize(name)) || (entry.kind && normalize(name) === normalize(event.role ?? ''))) &&
    (entry.kind !== 'production' || entry.titles?.some(title => normalize(title) === normalize(event.title))));
  return (matches.find(entry => !entry.kind) ?? matches.find(entry => entry.kind === 'company') ?? matches.find(entry => entry.kind === 'production'))?.photo;
}

export function eventPhoto(event: Event): Photo | undefined {
  return event.image ?? (event.useVenuePhoto !== false ? suggestedVenuePhoto(event) : undefined);
}

export function isVenuePhoto(image: Photo) {
  return catalogue.some(entry => entry.photo.src === image.src);
}
