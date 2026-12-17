import type { Metadata } from 'next';
import Link from 'next/link';
import { artist } from '../content/site';
import { siteReady, siteUrl, visiblePages } from '../lib/site';
import { DesignPicker } from '../components/DesignPicker';
import { designInitScript, designSettings } from '../content/design';
import './globals.css';
import './designs.css';

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: artist.name + ' | ' + artist.profession, template: '%s | ' + artist.name },
  description: artist.description,
  robots: { index: siteReady, follow: siteReady }
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en-GB" data-design={designSettings.defaultDesign} suppressHydrationWarning>
    <head>{designSettings.showPicker && <script dangerouslySetInnerHTML={{ __html: designInitScript }} />}</head>
    <body>
    <a className="skip" href="#main">Skip to content</a>
    {designSettings.showPicker && <DesignPicker initialDesign={designSettings.defaultDesign} />}
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Lauren Bagge home">Lauren Bagge</Link>
        <nav aria-label="Main navigation" className="navigation">
          {visiblePages.map(page => <Link key={page.slug} href={'/' + page.slug}>{page.label}</Link>)}
        </nav>
      </div>
    </header>
    <main id="main">{children}</main>
    <footer className="footer"><div className="footer-inner">
      <Link href="/" className="footer-brand">{artist.name}</Link>
      <div className="footer-links">{artist.links.map(link => <a key={link.url} href={link.url}>{link.label}</a>)}</div>
      <small>© {new Date().getFullYear()} {artist.name}</small>
    </div></footer>
  </body></html>;
}
