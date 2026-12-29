export type Channel = 'email' | 'whatsapp' | 'social' | 'form';
export type TrafficEvent = { id: string; visit: string; kind: 'page' | Channel; path: string; source: string; campaign: string; at?: string };
const token = /^[a-z0-9][a-z0-9._-]{0,79}$/;
const id = /^[a-f0-9-]{36}$/i;
const sourceToken = (value: unknown, fallback: string) => typeof value === 'string' && token.test(value.toLowerCase()) ? value.toLowerCase() : fallback;
export function sourceFor(referrer: string, currentOrigin: string, utmSource: string | null, utmCampaign: string | null) {
  let source = sourceToken(utmSource, '');
  if (!source && referrer) {
    try {
      const url = new URL(referrer);
      if (url.origin !== currentOrigin) source = sourceToken(url.hostname.replace(/^www\./, ''), '');
    } catch {}
  }
  // Mobile apps and browsers frequently suppress referrers.
  return { source: source || 'direct-unknown', campaign: sourceToken(utmCampaign, '') };
}
export function channelFor(href: string): Channel | null {
  if (href.toLowerCase().startsWith('mailto:')) return 'email';
  try {
    const u = new URL(href);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    const matches = (d: string) => host === d || host.endsWith('.' + d);
    if (matches('wa.me') || matches('whatsapp.com')) return 'whatsapp';
    if (['instagram.com','facebook.com','fb.com','youtube.com','youtu.be','tiktok.com','linkedin.com','x.com','twitter.com','threads.net','soundcloud.com','vimeo.com'].some(matches)) return 'social';
  } catch {}
  return null;
}
export function validateTraffic(v: unknown, paths: string[]): TrafficEvent | null {
  if (!v || typeof v !== 'object') return null;
  const x = v as Partial<TrafficEvent>;
  if (typeof x.id !== 'string' || !id.test(x.id) || typeof x.visit !== 'string' || !id.test(x.visit) ||
    !['page','email','whatsapp','social','form'].includes(x.kind ?? '') || !paths.includes(x.path ?? '')) return null;
  return { id: x.id, visit: x.visit, kind: x.kind!, path: x.path!, source: sourceToken(x.source, 'direct-unknown'), campaign: sourceToken(x.campaign, '') };
}
type Breakdown = { label: string; visits: number; views: number; contactVisits: number; actions: number; channels: Record<Channel, number>; converted: number; rate: number };
export function summarize(events: TrafficEvent[]) {
  const visits = new Set<string>(), contact = new Set<string>(), converted = new Set<string>();
  let views = 0, contactViews = 0;
  const channels = { email: 0, whatsapp: 0, social: 0, form: 0 };
  const sources = new Map<string, { visits: Set<string>; contact: Set<string>; converted: Set<string>; views: number; actions: number; channels: Record<Channel, number> }>();
  const perSourcePage = new Map<string, Map<string, number>>(), pageViews = new Map<string, number>(), campaigns = new Map<string, number>(), landings = new Map<string, number>();
  const seen = new Set<string>(), seenCampaign = new Set<string>();
  for (const e of [...events].sort((a,b) => (a.at ?? '').localeCompare(b.at ?? '') || Number(b.kind === 'page') - Number(a.kind === 'page'))) {
    if (seen.has(e.id)) continue; seen.add(e.id);
    const s = sources.get(e.source) ?? { visits: new Set(), contact: new Set(), converted: new Set(), views: 0, actions: 0, channels: { email: 0, whatsapp: 0, social: 0, form: 0 } };
    sources.set(e.source, s);
    if (e.kind === 'page') {
      if (!visits.has(e.visit)) landings.set(e.path, (landings.get(e.path) ?? 0) + 1);
      visits.add(e.visit); s.visits.add(e.visit); views++; s.views++;
      pageViews.set(e.path, (pageViews.get(e.path) ?? 0) + 1);
      const sp = perSourcePage.get(e.source) ?? new Map<string, number>();
      sp.set(e.path, (sp.get(e.path) ?? 0) + 1); perSourcePage.set(e.source, sp);
      if (e.path === '/contact') { contactViews++; contact.add(e.visit); s.contact.add(e.visit); }
      if (!seenCampaign.has(e.visit)) { seenCampaign.add(e.visit); campaigns.set(e.campaign || 'untagged', (campaigns.get(e.campaign || 'untagged') ?? 0) + 1); }
    } else { channels[e.kind]++; converted.add(e.visit); s.converted.add(e.visit); s.actions++; s.channels[e.kind]++; }
  }
  // Only page-view-observed visits count towards the conversion rate.
  const matchedConverted = [...converted].filter(v => visits.has(v)).length;
  const breakdown: Breakdown[] = [...sources].map(([label,s]) => {
    const converted = [...s.converted].filter(v => s.visits.has(v)).length;
    return { label, visits: s.visits.size, views: s.views, contactVisits: s.contact.size, actions: s.actions, channels: s.channels,
      converted, rate: s.visits.size ? converted / s.visits.size : 0 };
  }).sort((a,b) => b.visits-a.visits);
  const sorted = (map: Map<string, number>) => [...map].sort((a,b) => b[1]-a[1]);
  return { visits: visits.size, views, contactViews, contactVisits: contact.size, convertedVisits: matchedConverted,
    conversionRate: visits.size ? matchedConverted/visits.size : 0, channels, breakdown,
    pagesBySource: [...perSourcePage].map(([source,counts])=>({source, pages: sorted(counts)})).sort((a,b)=>a.source.localeCompare(b.source)), pages: sorted(pageViews), campaigns: sorted(campaigns), landings: sorted(landings) };
}
