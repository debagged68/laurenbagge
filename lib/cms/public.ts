import 'server-only';
import { cache } from 'react';
import { artist, pages, siteConfig } from '../../content/site';
import { siteReady } from '../site';
import { publicRecords } from './store';
import { seedHome, type HomeContent, type PageContent } from './model';

export const publicContent = cache(async () => {
  const all = await publicRecords();
  const h = all.find(r => r.key === 'home')!;
  // The original preview is preserved before initial publication; saved drafts never leak.
  const home = (h.version === 0 && !siteReady ? h.draft : h.published) as HomeContent | null;
  const homeData = home ?? { ...seedHome, homeIntro: '', hero: null, socialImage: null, contactLinks: [], links: [] };
  return {
    artist: { ...artist, ...homeData, hero: !siteReady && h.previewSeedHero && !homeData.hero ? seedHome.hero : homeData.hero, contactEmail: homeData.contactEmail ?? seedHome.contactEmail },
    pages: pages.map(p => {
      const r = all.find(r => r.key === p.slug)!;
      const c = (r.version === 0 && !siteReady ? r.draft : r.published) as PageContent | null;
      return { ...p, description: c?.description ?? p.description, subtitle: c?.subtitle ?? p.subtitle, intro: c?.intro ?? '', image: c?.image ?? undefined,
        blocks: c?.blocks ?? [], published: !!r.published };
    }),
    sections: siteConfig.home.sections
  };
});
