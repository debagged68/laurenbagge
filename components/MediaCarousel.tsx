'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { labels, siteConfig, type Photo } from '../content/site';

const config=siteConfig.mediaCarousel;
const edgeTolerance=2;
export function MediaCarousel({photos}:{photos:Photo[]}) {
  const section=useRef<HTMLElement>(null), track=useRef<HTMLDivElement>(null);
  const direction=useRef(1), resumeAt=useRef(0);
  const [edges,setEdges]=useState({previous:false,next:false});
  const [paused,setPaused]=useState(false), [reducedMotion,setReducedMotion]=useState(false);

  const updateEdges=useCallback(()=>{
    const el=track.current;
    if(!el)return;
    const previous=el.scrollLeft>edgeTolerance;
    const next=el.scrollLeft+el.clientWidth<el.scrollWidth-edgeTolerance;
    setEdges(old=>old.previous===previous&&old.next===next?old:{previous,next});
  },[]);
  const move=useCallback((side:number,manual=false)=>{
    const el=track.current;
    const first=el?.children.item(0) as HTMLElement|null|undefined;
    const second=el?.children.item(1) as HTMLElement|null|undefined;
    if(!el||!first||!second)return;
    if(manual)resumeAt.current=Date.now()+config.autoScrollMs*2;
    const step=second.offsetLeft-first.offsetLeft;
    el.scrollBy({left:side*Math.abs(step),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[]);
  useEffect(()=>{
    const el=track.current;
    if(!el)return;
    const observer=new ResizeObserver(updateEdges);
    observer.observe(el);
    if(el.firstElementChild)observer.observe(el.firstElementChild);
    updateEdges();
    return()=>observer.disconnect();
  },[photos.length,updateEdges]);
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReducedMotion(preference.matches);
    update();preference.addEventListener('change',update);
    return()=>preference.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    const el=track.current, container=section.current;
    if(!el||!container||paused||reducedMotion||!config.autoScrollMs||photos.length<2)return;
    let visible=false;
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.25});
    observer.observe(container);
    const timer=window.setInterval(()=>{
      if(!visible||document.hidden||container.matches(':hover')||container.contains(document.activeElement)||Date.now()<resumeAt.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      if(el.scrollWidth-el.clientWidth<=edgeTolerance)return;
      if(el.scrollLeft+el.clientWidth>=el.scrollWidth-edgeTolerance)direction.current=-1;
      if(el.scrollLeft<=edgeTolerance)direction.current=1;
      move(direction.current);
    },config.autoScrollMs);
    return()=>{observer.disconnect();window.clearInterval(timer);};
  },[move,paused,reducedMotion,photos.length]);
  if(!photos.length)return null;
  const scrollable=edges.previous||edges.next;
  return <section className="media-carousel" ref={section} aria-label={config.heading}>
    <div className="media-track" ref={track} tabIndex={0} aria-label={config.trackLabel} onScroll={updateEdges} onPointerDown={()=>{resumeAt.current=Date.now()+config.autoScrollMs*2;}}>
      {photos.map((p,i)=><figure className="media-slide" key={p.src+i}>
        <a className="media-photo-link" href={p.src} target="_blank" rel="noopener" aria-label={config.viewPhotoLabel+': '+p.alt}>
          <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes={config.imageSizes} unoptimized={p.src.startsWith('/api/media/')}/>
        </a>
        {(p.caption||p.credit)&&<figcaption>{p.caption&&<p>{p.caption}</p>}{p.credit&&<small>{labels.photographyCredit} {p.credit}</small>}</figcaption>}
      </figure>)}
    </div>
    {scrollable&&<>
      <button className="media-arrow media-previous" type="button" onClick={()=>move(-1,true)} disabled={!edges.previous} aria-label={config.previousLabel}>‹</button>
      <button className="media-arrow media-next" type="button" onClick={()=>move(1,true)} disabled={!edges.next} aria-label={config.nextLabel}>›</button>
      {!!config.autoScrollMs&&!reducedMotion&&<div className="media-controls"><button className="media-motion" type="button" aria-label={paused?config.playLabel:config.pauseLabel} onClick={()=>setPaused(value=>!value)}>{paused?'▶':'Ⅱ'}</button></div>}
    </>}
  </section>;
}
