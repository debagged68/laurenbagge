import type { LinkItem } from '../lib/cms/model';
export function ContactActions({ links }: { links: LinkItem[] }) {
  if (!links.length) return null;
  return <section className="contact-actions shell" style={{display:"flex",flexWrap:"wrap",gap:".8rem",paddingBlock:"1.4rem 2.5rem",justifyContent:"center"}} aria-label="Contact and social media">
    {links.map(link => <a className="button" href={link.url} key={link.url}>{link.label}</a>)}
  </section>;
}
