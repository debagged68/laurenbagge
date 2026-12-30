import type { Page, Photo } from '../content/site';
import { visiblePhoto } from './site';
export function instagramPostUrl(source?:string):boolean {
  if(!source)return false;
  try {
    const url=new URL(source);
    return url.protocol==='https:' && ['instagram.com','www.instagram.com'].includes(url.hostname) && /^(?:\/[^/]+)?\/(?:p|reel)\/[^/]+\/?$/.test(url.pathname);
  }catch{return false;}
}
export function instagramPhotos(pages: Page[], sourcePage: string): Photo[] {
  const page=pages.find(p=>p.slug===sourcePage);
  if (!page) return [];
  const photos=[...(page.image?[page.image]:[]),...page.blocks.flatMap(b=>b.type==='photo'?[b.image]:b.type==='gallery'?b.images:[])];
  return photos.filter((p,i)=> {
    if (!visiblePhoto(p) || !p.sourceUrl || photos.findIndex(x=>x.src===p.src)!==i) return false;
    return instagramPostUrl(p.sourceUrl);
  }).slice(0,24);
}
