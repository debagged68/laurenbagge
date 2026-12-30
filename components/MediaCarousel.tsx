'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { labels, type Photo } from '../content/site';

export function MediaCarousel({photos}:{photos:Photo[]}) {
  const track=useRef<HTMLDivElement>(null);
  const [index,setIndex]=useState(0);
  if (!photos.length) return null;
  const move=(next:number)=>{
    const el=track.current;
    const slide=el?.children.item(next) as HTMLElement | null;
    if(el&&slide) el.scrollTo({left:slide.getBoundingClientRect().left-el.getBoundingClientRect().left+el.scrollLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  return <section className="media-carousel" aria-label="Media photographs">
    <div className="media-track" ref={track} tabIndex={0} aria-label="Scrollable photo gallery" onScroll={()=>{
      const el=track.current;if(!el)return;
      const next=Array.from(el.children).reduce((best,child,i)=>Math.abs(child.getBoundingClientRect().left-el.getBoundingClientRect().left)<Math.abs(el.children[best].getBoundingClientRect().left-el.getBoundingClientRect().left)?i:best,0);
      setIndex(next);
    }}>
      {photos.map((p,i)=><figure className="media-slide" key={p.src+i}>
        <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 720px) 100vw, 65vw" unoptimized={p.src.startsWith('/api/media/')}/>
        {(p.caption||p.credit)&&<figcaption>{p.caption&&<p>{p.caption}</p>}{p.credit&&<small>{labels.photographyCredit} {p.credit}</small>}</figcaption>}
      </figure>)}
    </div>
    {photos.length>1&&<div className="media-controls">
      <button className="button" type="button" onClick={()=>move(index-1)} disabled={index===0} aria-label="Previous photo">←</button>
      <span aria-live="polite">{index+1} / {photos.length}</span>
      <button className="button" type="button" onClick={()=>move(index+1)} disabled={index===photos.length-1} aria-label="Next photo">→</button>
    </div>}
  </section>;
}
