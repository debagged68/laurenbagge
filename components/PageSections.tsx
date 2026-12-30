import Link from 'next/link';
import { labels, siteConfig, type Page } from '../content/site';
import { Picture } from './Picture';
import { Blocks } from './Blocks';
import { mediaPhotos, MEDIA_LIMIT } from '../lib/cms/model';
import { MediaCarousel } from './MediaCarousel';
import { siteReady, visiblePhoto } from '../lib/site';
import { Diary, diaryItems, upcoming } from './Diary';

export function PageSections({ page }: { page: Page }) {
  const sections = page.sections ?? siteConfig.pageDefaults.sections;
  const contentSections = page.contentSections ?? siteConfig.pageDefaults.contentSections;
  const biography = page.layout === 'biography';
  const portrait = biography ? visiblePhoto(page.image) : undefined;
  const renderedSections = sections.map(section => {
      if (section === 'heading' && ((!biography && page.subtitle) || page.intro || (!biography && page.layout!=='mediaCarousel' && page.showHeaderPhoto!==false && visiblePhoto(page.image)))) return <header key={section} className="page-heading" data-page-section={section}>
        {!biography && page.subtitle && <h2 className="page-subtitle">{page.subtitle}</h2>}
        {page.intro && <p className="intro editorial-copy">{page.intro}</p>}
        {!biography && page.layout !== 'mediaCarousel' && page.showHeaderPhoto !== false && page.image && <Picture image={page.image} priority sizes={siteConfig.imageSizes.pageHeading} />}
      </header>;
      if (section === 'content') return <div key={section} className="page-content" data-page-section={section}>
        {contentSections.map(content => {
          if (content === 'draft' && !page.published && !siteReady && page.layout !== 'diary' && page.layout !== 'mediaCarousel' && page.slug !== 'contact') return <section key={content} className="draft"><h2>{labels.draftTitle}</h2><p>{labels.draftText}</p><Link className="button" href="/">{labels.returnHome}</Link></section>;
          if (content === 'blocks') {
            if (page.layout === 'mediaCarousel') return <div key={content}><MediaCarousel photos={mediaPhotos(page).filter(p=>!p.reviewOnly&&visiblePhoto(p)).slice(0,MEDIA_LIMIT)}/><Blocks blocks={page.blocks.filter(b=>b.type!=='photo'&&b.type!=='gallery')}/></div>;
            if (page.layout === 'diary') {
              const items=diaryItems(page.blocks), future=upcoming(items);
              const past=items.filter(x=>!future.includes(x)).sort((a,b)=>b.date.localeCompare(a.date));
              return <div key={content} className="diary"><h2>Upcoming engagements</h2><Diary items={future} emptyLabel="New engagements will be announced here." />{past.length>0&&<><h2 className="diary-past">Past engagements</h2><Diary items={past} emptyLabel=""/></>}<Blocks blocks={page.blocks.filter(b=>b.type!=='events')}/></div>;
            }
            return <Blocks key={content} blocks={page.hideMediaBlocks ? page.blocks.filter(b=>b.type!=='links'&&b.type!=='photo'&&b.type!=='gallery') : page.blocks} />;
          }
          return null;
        })}
      </div>;
      return null;
    });
  return <article className={'shell inner-page page-'+page.slug+(biography?' biography-page-layout':'')+(portrait?' biography-page-with-photo':'')}>
    <h1 className="visually-hidden">{page.title}</h1>
    {biography?<>{sections.includes('heading')&&page.subtitle&&<h2 className="page-subtitle">{page.subtitle}</h2>}<div className="biography-page-copy">{portrait&&<aside className="biography-page-photo" aria-label="Biography photograph"><Picture image={portrait} priority sizes="(max-width: 760px) 100vw, 60vw"/></aside>}{renderedSections}</div></>:renderedSections}
  </article>;
}
