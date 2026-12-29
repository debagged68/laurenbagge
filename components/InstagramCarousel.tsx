'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Photo, siteConfig } from '../content/site';

type Config=typeof siteConfig.instagramCarousel;
export function InstagramCarousel({photos,config}:{photos:Photo[];config:Config}){
  const viewport=useRef<HTMLDivElement>(null),group=useRef<HTMLDivElement>(null);
  const [paused,setPaused]=useState(false),[hover,setHover]=useState(false),[focused,setFocused]=useState(false),[visible,setVisible]=useState(false),[reduced,setReduced]=useState(false);
  const moving=photos.length>1;
  useEffect(()=>{
    const m=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>{setReduced(m.matches);if(m.matches)setPaused(true);};
    update();m.addEventListener('change',update);
    const el=viewport.current;
    const observer=el?new IntersectionObserver(entries=>setVisible(entries[0].isIntersecting)):null;
    if(el&&observer)observer.observe(el);
    return()=>{m.removeEventListener('change',update);observer?.disconnect();};
  },[]);
  useEffect(()=>{
    if(!moving||paused||hover||focused||!visible||reduced)return;
    const timer=window.setInterval(()=>{
      const el=viewport.current,g=group.current;if(!el||!g)return;
      const w=g.getBoundingClientRect().width;
      if(w>0&&el.scrollWidth>el.clientWidth)el.scrollLeft=el.scrollLeft>=w?el.scrollLeft-w:el.scrollLeft+1;
    },32);
    return()=>window.clearInterval(timer);
  },[moving,paused,hover,focused,visible,reduced]);
  const step=(direction:number)=>{
    setPaused(true);
    const el=viewport.current,g=group.current;
    if(!el||!g)return;
    const card=g.firstElementChild?.getBoundingClientRect().width??240;
    if(!reduced&&direction<0&&el.scrollLeft<card)el.scrollLeft+=g.getBoundingClientRect().width;
    if(!reduced&&direction>0&&el.scrollLeft>=g.getBoundingClientRect().width)el.scrollLeft-=g.getBoundingClientRect().width;
    el.scrollBy({left:direction*(card+12),behavior:reduced?'instant':'smooth'});
  };
  return <section className="instagram-section" aria-label={config.heading}>
    <div className="instagram-heading shell"><div><h2>{config.heading}</h2><a href={config.profileUrl}>{config.handle}</a></div><div className="instagram-controls">
      {moving&&<><button type="button" onClick={()=>step(-1)} aria-label={config.previousLabel}>←</button>{!reduced&&<button type="button" onClick={()=>setPaused(p=>!p)}>{paused?config.playLabel:config.pauseLabel}</button>}<button type="button" onClick={()=>step(1)} aria-label={config.nextLabel}>→</button></>}
      <a href={config.profileUrl} className="instagram-profile">{config.profileLabel} ↗</a>
    </div></div>
    {photos.length>0&&<div className="instagram-viewport shell" ref={viewport} onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true);}} onPointerLeave={()=>setHover(false)} onPointerDown={()=>setPaused(true)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} aria-label={config.heading+' photos'}>
      <div className="instagram-track">{Array.from({length:moving&&!reduced?4:1},(_,copy)=><div className="instagram-group" key={copy} ref={copy===0?group:undefined} aria-hidden={copy!==0||undefined}>
        {photos.map(photo=><figure key={photo.src} className="instagram-tile"><a href={photo.sourceUrl} tabIndex={copy===0?0:-1} aria-label={photo.alt+' — Instagram'}><Image src={photo.src} alt={copy===0?photo.alt:''} width={photo.width} height={photo.height} sizes="(max-width: 650px) 56vw, 320px" unoptimized={photo.src.startsWith('/api/media/')}/></a>{photo.credit&&<figcaption>{photo.credit}</figcaption>}</figure>)}
      </div>)}</div>
    </div>}
    {photos.some(p=>p.reviewOnly)&&<p className="instagram-preview shell">{config.previewLabel}</p>}
  </section>;
}
