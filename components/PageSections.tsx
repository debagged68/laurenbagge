import Link from 'next/link';
import { labels, siteConfig, type Page } from '../content/site';
import { Picture } from './Picture';
import { Blocks } from './Blocks';
import { siteReady } from '../lib/site';

export function PageSections({ page }: { page: Page }) {
  const sections = page.sections ?? siteConfig.pageDefaults.sections;
  const contentSections = page.contentSections ?? siteConfig.pageDefaults.contentSections;
  return <article className="shell inner-page">
    {sections.map(section => {
      if (section === 'heading') return <header key={section} className="page-heading" data-page-section={section}>
        <h1>{page.title}<span className="period">.</span></h1>
        {page.intro && <p className="intro">{page.intro}</p>}
        {page.image && <Picture image={page.image} priority sizes={siteConfig.imageSizes.pageHeading} />}
      </header>;
      if (section === 'content') return <div key={section} className="page-content" data-page-section={section}>
        {contentSections.map(content => {
          if (content === 'draft' && !page.published && !siteReady) return <section key={content} className="draft"><h2>{labels.draftTitle}</h2><p>{labels.draftText}</p><Link href="/">{labels.returnHome}</Link></section>;
          if (content === 'blocks') return <Blocks key={content} blocks={page.blocks} />;
          return null;
        })}
      </div>;
      return null;
    })}
  </article>;
}
