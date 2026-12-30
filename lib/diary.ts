import type { EventBlock } from '../content/site';
export type Engagement = EventBlock['items'][number];

export function londonToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = (type: string) => parts.find(p=>p.type===type)?.value;
  return [part('year'),part('month'),part('day')].join('-');
}
export function isPast(event: Engagement, now = new Date()) {
  return (event.endDate || event.date) < londonToday(now);
}
export function upcoming(items: Engagement[], now = new Date()) {
  return items.filter(event=>!isPast(event,now)).sort((a,b)=>a.date.localeCompare(b.date));
}
export function formatEventDate(date: string) {
  return new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
}
