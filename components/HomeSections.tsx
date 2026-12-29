import Link from 'next/link';
import { Fragment } from 'react';
import { labels, siteConfig, type HomeSection, type Page, type Photo } from '../content/site';
import { siteReady, visiblePhoto } from '../lib/site';
import { Picture } from './Picture';
import { Blocks } from './Blocks';

type Artist = { contactLinks: {label:string;url:string}[]; name: string; nameParts: string[]; profession: string; homeIntro: string; hero: Photo | null };
function renderSection(section: HomeSection, artist: Artist, pages: Page[]) {
  switch (section.type) {
    case 'artistHero': {
      const hero = visiblePhoto(artist.hero);
      const cta = pages.find(page => page.slug === section.ctaPage);
      return <section key={section.id} data-home-section={section.id} className={hero ? 'hero hero-with-image' : 'hero'}>
        <div className="hero-copy">
          <p className="eyebrow">{artist.profession}</p>
          <h1>{artist.nameParts.map((part, index) => <Fragment key={index}>{index > 0 && ' '}<span className={index === 0 ? 'name-first' : 'name-last'}>{part}{index === artist.nameParts.length - 1 && <span className="period">.</span>}</span></Fragment>)}</h1>
          {artist.homeIntro && <p className="intro">{artist.homeIntro}</p>}
          {cta && <Link className="button" href={'/' + cta.slug}>{cta.label}</Link>}
          {artist.contactLinks.length > 0 && <div style={{display:"flex",gap:".65rem",flexWrap:"wrap",marginTop:"1rem"}}>{artist.contactLinks.map(link=><a className="button" key={link.url} href={link.url}>{link.label}</a>)}</div>}
          {!siteReady && <p className="preview-note">{labels.draftSite}</p>}
        </div>
        {hero && <Picture image={hero} priority sizes={siteConfig.imageSizes.home} />}
      </section>;
    }
    case 'pageLinks': {
      const links = section.links.flatMap(link => {
        const page = pages.find(page => page.slug === link.page);
        return page ? [{ page, role: link.role }] : [];
      });
      if (!links.length) return null;
      return <section key={section.id} data-home-section={section.id} className="home-links shell" aria-label={section.label}>
        {links.map(({page, role}) => <Link key={page.slug} className="home-link" data-home-link={page.slug} data-link-role={role} href={'/' + page.slug}>
          <span className="home-link-copy"><span>{page.label}</span><span className="home-link-description">{page.description}</span></span><span aria-hidden="true" className="home-link-arrow" />
        </Link>)}
      </section>;
    }
    case 'featuredQuote': {
      const quote = pages.find(page => page.slug === section.sourcePage && page.published)?.blocks.find(block => block.type === 'quote');
      if (!quote) return null;
      return <figure key={section.id} data-home-section={section.id} className="featured-quote review"><blockquote>{quote.quote}</blockquote><figcaption>{quote.url ? <a href={quote.url}>{quote.attribution}</a> : quote.attribution}</figcaption></figure>;
    }
    case 'pageGallery': {
      const page = pages.find(p => p.slug === section.sourcePage);
      const images = page?.blocks.flatMap(block => block.type === 'gallery' ? block.images.filter(image => visiblePhoto(image)) : []) ?? [];
      if (!page || !images.length) return null;
      return <section key={section.id} data-home-section={section.id} className="home-gallery shell">
        <div className="home-gallery-heading"><h2>{section.heading}</h2><Link href={'/' + page.slug}>{section.linkLabel}</Link></div>
        <div className="gallery">{images.map(image => <Picture key={image.src} image={image} sizes="(max-width: 650px) 100vw, 50vw" />)}</div>
      </section>;
    }
    case 'blocks':
      return <section key={section.id} data-home-section={section.id} className="shell"><Blocks blocks={section.blocks} /></section>;
  }
}

export function HomeSections({ sections, artist, pages }: { sections: HomeSection[]; artist: Artist; pages: Page[] }) {
  return <div className="home-layout">{sections.map(section => renderSection(section, artist, pages))}</div>;
}
