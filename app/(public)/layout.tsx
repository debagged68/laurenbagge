import Link from 'next/link';
import { redirect } from 'next/navigation';
import { labels, siteConfig } from '../../content/site';
import { publicContent } from '../../lib/cms/public';
import { ownerEnabled, analyticsEnabled } from '../../lib/cms/store';
import { InstagramCarousel } from '../../components/InstagramCarousel';
import { TrafficTracker } from '../../components/TrafficTracker';

export const dynamic = 'force-dynamic';
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  if (ownerEnabled) redirect('/content-manager');
  const { artist, pages } = await publicContent();
  const footerLinks = [...artist.links, ...artist.contactLinks].filter((link, i, all) => {
    try {
      const host = new URL(link.url).hostname.toLowerCase();
      return host !== "instagram.com" && !host.endsWith(".instagram.com") && all.findIndex(x => x.url === link.url) === i;
    } catch { return false; }
  });
  const headerBrand = [artist.name, siteConfig.headerBrandSuffix].filter(Boolean).join(siteConfig.titleSeparator);
  return <>
    <a className="skip" href="#main">{labels.skip}</a>
    <header className="header"><div className="header-inner">
      <Link href="/" className="brand" aria-label={headerBrand + ' ' + labels.home}>{headerBrand}</Link>
      <nav aria-label={labels.navigation} className="navigation">
        <Link href="/">Home</Link>
        {pages.filter(page => page.navigation !== false).map(page => <Link key={page.slug} href={'/' + page.slug} data-nav-contact={page.slug===siteConfig.contactAction.page?'true':undefined}>{page.label}</Link>)}
      </nav>
    </div></header>
    <main id="main">{children}</main>
    <InstagramCarousel config={siteConfig.instagramCarousel}/>
    <footer className="footer"><div className="footer-inner">
      <Link href="/" className="footer-brand">{artist.name}</Link>
      <div className="footer-links">{footerLinks.map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</div>
      <Link href="/privacy" className="footer-privacy">{labels.privacy}</Link>
      <small>© {new Date().getFullYear()} {artist.name}</small>
    </div></footer>
    {analyticsEnabled && <TrafficTracker />}
  </>;
}
