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
  const highlights = ['biography', 'schedule', 'media', 'press', 'contact'].map(slug => visiblePages.find(page => page.slug === slug)).filter(page => page !== undefined);
  const pressQuote = pages.find(page => page.slug === 'press' && page.published)?.blocks.find(block => block.type === 'quote');
  return <>
    {siteReady && <JsonLd data={personSchema()} />}
    <div className="home-layout">
    <section className={artist.hero ? 'hero hero-with-image' : 'hero'}>
      <div className="hero-copy">
        <p className="eyebrow">{artist.profession}</p>
        <h1><span className="name-first">Lauren</span>{' '}<span className="name-last">Bagge<span className="period">.</span></span></h1>
        {artist.homeIntro && <p className="intro">{artist.homeIntro}</p>}
        {pages.find(page => page.slug === 'biography' && page.published) && <Link className="button" href="/biography">Biography</Link>}
        {!siteReady && <p className="preview-note">Website in development</p>}
      </div>
      {artist.hero && <Picture image={artist.hero} priority />}
    </section>
    {highlights.length > 0 && <section className="home-links shell" aria-label="Explore">
      {highlights.map(page => <Link key={page.slug} className={'home-link home-link--' + page.slug} href={'/' + page.slug}><span className="home-link-copy"><span>{page.label}</span><span className="home-link-description">{page.description}</span></span><span aria-hidden="true" className="home-link-arrow" /></Link>)}
    </section>}
    {pressQuote && <figure className="portrait-featured-quote review"><blockquote>{pressQuote.quote}</blockquote><figcaption>{pressQuote.url ? <a href={pressQuote.url}>{pressQuote.attribution}</a> : pressQuote.attribution}</figcaption></figure>}
    </div>
  </>;
}
