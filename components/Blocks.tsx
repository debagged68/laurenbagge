import { labels, siteConfig, type Block } from '../content/site';
import { visiblePhoto } from '../lib/site';
import { Picture } from './Picture';

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <div className="blocks">{blocks.map((block, i) => {
    switch (block.type) {
      case 'text':
        return <section className="prose" key={i}>{block.heading && <h2>{block.heading}</h2>}<p className="editorial-copy">{block.paragraphs.join('\n\n')}</p></section>;
      case 'photo':
        return <section key={i}><Picture image={block.image} sizes={siteConfig.imageSizes.photo} />{block.caption && <p className="muted">{block.caption}</p>}</section>;
      case 'links':
        return <section className="link-block" key={i}>{block.heading && <h2>{block.heading}</h2>}<ul className="item-list">{block.items.map(item => <li key={item.url}><a className="button" href={item.url}>{item.label} <span aria-hidden="true">↗</span></a>{item.description && <p>{item.description}</p>}</li>)}</ul></section>;
      case 'events':
        return <section className="event-block" key={i}>{block.heading && <h2>{block.heading}</h2>}<ul className="item-list">{block.items.map(event => <li key={event.title + event.date}>
          <time dateTime={event.date}>{event.dateLabel}</time><h3>{event.title}</h3>
          <p>{[event.role, event.venue, event.location].filter(Boolean).join(' · ')}</p>
          {event.url && <a className="button" href={event.url}>{labels.performanceDetails} <span aria-hidden="true">↗</span></a>}
        </li>)}</ul></section>;
      case 'quote':
        return <figure className="review" key={i}><blockquote>{block.quote}</blockquote><figcaption>{block.url ? <a href={block.url}>{block.attribution}</a> : block.attribution}</figcaption></figure>;
      case 'gallery':
        if (!block.images.some(image => visiblePhoto(image))) return null;
        return <section className="gallery" key={i}>{block.images.map(image => <Picture key={image.src} image={image} sizes={siteConfig.imageSizes.gallery} />)}</section>;
    }
  })}</div>;
}
