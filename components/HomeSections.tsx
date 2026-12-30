import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { labels, siteConfig, type HomeSection, type Page, type Photo } from '../content/site';
import { siteReady, visiblePhoto } from '../lib/site';
import { Picture } from './Picture';
import { Blocks } from './Blocks';
import { Diary, diaryItems, upcoming } from './Diary';

type Artist = { contactLinks: {label:string;url:string}[]; description: string; name: string; nameParts: string[]; profession: string; homeIntro: string; hero: Photo | null; biographyPhoto?: Photo | null };
function renderSection(section: HomeSection, artist: Artist, pages: Page[]) {
  const contactPage=pages.find(page=>page.slug===siteConfig.contactAction.page);
  switch (section.type) {
    case 'artistHero': {
      const hero = visiblePhoto(artist.hero);
      const cta = pages.find(page => page.slug === section.ctaPage);
      return <section key={section.id} data-home-section={section.id} className={hero ? 'hero hero-with-image' : 'hero'} data-portrait-landscape={hero && hero.width/hero.height>=1.35 ? 'true' : undefined} style={hero ? {'--portrait-aspect':hero.width/hero.height} as CSSProperties : undefined}>
        <div className="hero-copy">
          <p className="eyebrow">{artist.profession}</p>
          {section.showContactAction!==false&&contactPage&&<div className="hero-contact-area"><Link className="button hero-contact-button" href={'/'+contactPage.slug}>{siteConfig.contactAction.label}<span aria-hidden="true"> →</span></Link></div>}
          <h1>{artist.nameParts.map((part, index) => <Fragment key={index}>{index > 0 && ' '}<span className={index === 0 ? 'name-first' : 'name-last'}>{part}{index === artist.nameParts.length - 1 && <span className="period">.</span>}</span></Fragment>)}</h1>
          
          {cta && <Link className="button hero-bio-link" href={'/' + cta.slug}>Biography</Link>}<a className="hero-scroll" href="#biography-preview" aria-label={labels.scrollToBio}><span className="hero-scroll-text">{labels.scrollToBio}</span><span className="hero-arrow" aria-hidden="true">↓</span></a>
          {artist.contactLinks.length > 0 && <div className="hero-direct-links">{artist.contactLinks.map(link=><a className="button" key={link.url} href={link.url}>{link.label}</a>)}</div>}
          {!siteReady && <p className="preview-note">{labels.draftSite}</p>}
        </div>
        {hero && <Picture image={hero} priority sizes={siteConfig.imageSizes.home} />}
      </section>;
    }
    case 'biographyPreview': {
      const bio = pages.find(p=>p.slug===section.sourcePage);
      if (!bio) return null;
      const imagePage=pages.find(p=>p.slug===section.imageSourcePage);
      const image=artist.biographyPhoto === undefined ? imagePage?.blocks.flatMap(b=>b.type==='photo'?[b.image]:b.type==='gallery'?b.images:[]).find(p=>visiblePhoto(p)) : visiblePhoto(artist.biographyPhoto);
      const excerpt = artist.homeIntro || bio.intro || bio.blocks.flatMap(b=>b.type==='text'?b.paragraphs:[]).slice(0,2).join('\n\n') || artist.description;
      return <section key={section.id} data-home-section={section.id} className={'biography-preview shell'+(image?'':' biography-preview-no-image')} id={section.id} aria-label={bio.label}>
        {image&&<div className="biography-overview"><Picture image={image} sizes="(max-width: 720px) 100vw, 50vw"/></div>}
        <div className="biography-excerpt">{section.heading&&<h2>{section.heading}</h2>}{excerpt.split(/\n\n+/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}<div className="biography-actions"><Link className="button" href={'/'+bio.slug}>{section.linkLabel}</Link>{section.showContactAction!==false&&contactPage&&<Link className="button biography-contact-button" href={'/'+contactPage.slug}>{siteConfig.contactAction.label}</Link>}</div></div>
      </section>;
    }
    case 'schedulePreview': {
      const page=pages.find(p=>p.slug===section.sourcePage); if(!page)return null;
      const events=upcoming(diaryItems(page.blocks)).slice(0,3);
      return <section key={section.id} data-home-section={section.id} className="schedule-preview shell"><div className="section-heading"><h2>{section.heading}</h2><Link className="button schedule-action" href={'/'+page.slug}>{section.linkLabel}</Link></div><Diary items={events} emptyLabel="New performances will be announced here." compact/></section>;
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
        <div className="home-gallery-heading"><h2>{section.heading}</h2><Link className="button" href={'/' + page.slug}>{section.linkLabel}</Link></div>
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
