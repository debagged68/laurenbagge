'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { labels, siteConfig, type Photo } from '../content/site';
import { mediaScrollMetrics, mediaScrollTarget } from '../lib/media-carousel';

const config=siteConfig.mediaCarousel;
const edgeTolerance=2;
export function MediaCarousel({photos}:{photos:Photo[]}) {
  const section=useRef<HTMLElement>(null), track=useRef<HTMLDivElement>(null);
  const direction=useRef(1), resumeAt=useRef(0);
  const [edges,setEdges]=useState({previous:false,next:false});
  const [reducedMotion,setReducedMotion]=useState(false);

  const updateEdges=useCallback(()=>{
    const el=track.current;
    if(!el)return;
    const {position,viewport,extent}=mediaScrollMetrics(el,getComputedStyle(el).flexDirection==='column');
    const previous=position>edgeTolerance;
    const next=position+viewport<extent-edgeTolerance;
    setEdges(old=>old.previous===previous&&old.next===next?old:{previous,next});
  },[]);
  const move=useCallback((side:number,manual=false)=>{
    const el=track.current;
    if(!el||el.children.length<2)return;
    if(manual)resumeAt.current=Date.now()+config.autoScrollMs*2;
    const vertical=getComputedStyle(el).flexDirection==='column';
    const {position,viewport,extent}=mediaScrollMetrics(el,vertical);
    const starts=Array.from(el.children,child=>vertical?(child as HTMLElement).offsetTop:(child as HTMLElement).offsetLeft);
    const target=mediaScrollTarget(starts,position,extent-viewport,side,edgeTolerance);
    el.scrollTo({...(vertical?{top:target}:{left:target}),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[]);
  useEffect(()=>{
    const el=track.current;
    if(!el)return;
    const observer=new ResizeObserver(updateEdges);
    observer.observe(el);
    for(const child of el.children)observer.observe(child);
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
    if(!el||!container||reducedMotion||!config.autoScrollMs||photos.length<2)return;
    let visible=false;
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.25});
    observer.observe(container);
    const timer=window.setInterval(()=>{
      if(!visible||document.hidden||container.matches(':hover')||container.contains(document.activeElement)||Date.now()<resumeAt.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const {position,viewport,extent}=mediaScrollMetrics(el,getComputedStyle(el).flexDirection==='column');
      if(extent-viewport<=edgeTolerance)return;
      if(position+viewport>=extent-edgeTolerance)direction.current=-1;
      if(position<=edgeTolerance)direction.current=1;
      move(direction.current);
    },config.autoScrollMs);
    return()=>{observer.disconnect();window.clearInterval(timer);};
  },[move,reducedMotion,photos.length]);
  if(!photos.length)return null;
  const scrollable=edges.previous||edges.next;
  const maxAspect=Math.max(1,...photos.map(p=>p.width/p.height));
  return <section className="media-carousel" ref={section} aria-label={config.heading} style={{'--media-max-aspect':maxAspect} as CSSProperties}>
    <div className="media-track" ref={track} tabIndex={0} aria-label={config.trackLabel} onScroll={updateEdges} onPointerDown={()=>{resumeAt.current=Date.now()+config.autoScrollMs*2;}}>
      {photos.map((p,i)=><figure className="media-slide" key={p.src+i} style={{'--media-photo-aspect':p.width/p.height} as CSSProperties}>
        <a className="media-photo-link" href={p.src} target="_blank" rel="noopener" aria-label={config.viewPhotoLabel+': '+p.alt}>
          <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes={config.imageSizes} unoptimized={p.src.startsWith('/api/media/')}/>
        </a>
        {(p.subjectTitle||p.caption||p.credit)&&<figcaption>{p.subjectTitle&&<strong className="photo-subject">{p.subjectTitle}</strong>}{p.caption&&<p>{p.caption}</p>}{p.credit&&<small>{labels.photographyCredit} {p.credit}</small>}</figcaption>}
      </figure>)}
    </div>
    {scrollable&&<>
      <button className="media-arrow media-previous" type="button" onClick={()=>move(-1,true)} disabled={!edges.previous} aria-label={config.previousLabel}>‹</button>
      <button className="media-arrow media-next" type="button" onClick={()=>move(1,true)} disabled={!edges.next} aria-label={config.nextLabel}>›</button>
    </>}
  </section>;
}
