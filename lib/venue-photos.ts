import catalogue from '../config/venue-photos.json';
import type { EventBlock, Photo } from '../content/site';

const normalize = (name: string) => name.trim().toLowerCase().replace(/[,.]/g, '').replace(/\s+/g, ' ');
type Event = EventBlock['items'][number];

export function suggestedVenuePhoto(event: Pick<Event, 'venue' | 'location'>): Photo | undefined {
  const names = [event.venue, event.location, [event.venue,event.location].filter(Boolean).join(', ')].map(normalize);
  const matches = catalogue.filter(entry => entry.names.some(name => names.includes(normalize(name))));
  return (matches.find(entry => entry.kind !== 'company') ?? matches.find(entry => entry.kind === 'company'))?.photo;
}

export function eventPhoto(event: Event): Photo | undefined {
  return event.image ?? (event.useVenuePhoto !== false ? suggestedVenuePhoto(event) : undefined);
}

export function isVenuePhoto(image: Photo) {
  return catalogue.some(entry => entry.photo.src === image.src);
}
