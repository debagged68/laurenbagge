import Link from 'next/link';
import { artist, pages } from '../content/site';
import { Picture } from '../components/Picture';
import { JsonLd } from '../components/JsonLd';
import { personSchema, siteReady, visiblePages } from '../lib/site';
import { pageMetadata } from '../lib/metadata';

export const metadata = {
  ...pageMetadata(artist.name, artist.description, '/', true, artist.hero ?? undefined),
  title: { absolute: artist.name + ' | ' + artist.profession }
};

export default function Home() {
  const highlights = ['biography', 'schedule', 'media', 'contact'].map(slug => visiblePages.find(page => page.slug === slug)).filter(page => page !== undefined);
  return <>
    {siteReady && <JsonLd data={personSchema()} />}
    <section className={artist.hero ? 'hero hero-with-image' : 'hero'}>
      <div className="hero-copy">
        <p className="eyebrow">{artist.profession}</p>
        <h1>Lauren<br/>Bagge<span className="period">.</span></h1>
        {artist.homeIntro && <p className="intro">{artist.homeIntro}</p>}
        {pages.find(page => page.slug === 'biography' && page.published) && <Link className="button" href="/biography">Biography</Link>}
        {!siteReady && <p className="preview-note">Website in development</p>}
      </div>
      {artist.hero && <Picture image={artist.hero} priority />}
    </section>
    {highlights.length > 0 && <section className="home-links shell" aria-label="Explore">
      {highlights.map(page => <Link key={page.slug} className="home-link" href={'/' + page.slug}><span>{page.label}</span><span aria-hidden="true">↗</span></Link>)}
    </section>}
  </>;
}
