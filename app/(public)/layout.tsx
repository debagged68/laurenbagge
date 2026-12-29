import Link from 'next/link';
import { redirect } from 'next/navigation';
import { labels, siteConfig } from '../../content/site';
import { DesignPicker } from '../../components/DesignPicker';
import { designSettings, designs } from '../../content/design';
import { publicContent } from '../../lib/cms/public';
import { ownerEnabled, analyticsEnabled } from '../../lib/cms/store';
import { InstagramCarousel } from '../../components/InstagramCarousel';
import { instagramPhotos } from '../../lib/instagram';
import { TrafficTracker } from '../../components/TrafficTracker';

export const dynamic = 'force-dynamic';
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  if (ownerEnabled) redirect('/content-manager');
  const { artist, pages } = await publicContent();
  return <>
    <a className="skip" href="#main">{labels.skip}</a>
    <header className="header"><div className="header-inner">
      <Link href="/" className="brand" aria-label={artist.name + ' ' + labels.home}>{artist.name}</Link>
      <nav aria-label={labels.navigation} className="navigation">
        <Link href="/">Home</Link>
        {pages.filter(page => page.navigation !== false).map(page => <Link key={page.slug} href={'/' + page.slug} data-nav-contact={page.slug===siteConfig.contactAction.page?'true':undefined}>{page.label}</Link>)}
      </nav>
    </div></header>
    <main id="main">{children}</main>
    <InstagramCarousel photos={instagramPhotos(pages,siteConfig.instagramCarousel.sourcePage)} config={siteConfig.instagramCarousel}/>
    {designSettings.showPicker && <DesignPicker initialDesign={designSettings.defaultDesign} options={designs} storageKey={designSettings.storageKey} label={designSettings.pickerLabel} />}
    <footer className="footer"><div className="footer-inner">
      <Link href="/" className="footer-brand">{artist.name}</Link>
      <div className="footer-links">{[...artist.links, ...artist.contactLinks].filter((link,i,all) => all.findIndex(x=>x.url===link.url)===i).map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</div>
      <Link href="/privacy">Privacy &amp; analytics</Link>
      <small>© {new Date().getFullYear()} {artist.name}</small>
    </div></footer>
    {analyticsEnabled && <TrafficTracker />}
  </>;
}
