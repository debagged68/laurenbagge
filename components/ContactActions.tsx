import type { LinkItem } from '../lib/cms/model';
export function ContactActions({ links,email }: { links: LinkItem[]; email:string }) {
  const actions=links.filter(link=>{
    try {
      const url=new URL(link.url);
      const host=url.hostname.toLowerCase();
      if(host==='instagram.com'||host.endsWith('.instagram.com'))return false;
      return url.protocol!=='mailto:'||url.pathname.toLowerCase()!==email.toLowerCase();
    } catch {return false;}
  });
  if (!actions.length) return null;
  return <section className="contact-actions shell" style={{display:"flex",flexWrap:"wrap",gap:".8rem",paddingBlock:"1.4rem 2.5rem",justifyContent:"center"}} aria-label="Contact and social media">
    {actions.map(link => <a className="button" href={link.url} key={link.url}>{link.label}</a>)}
  </section>;
}
