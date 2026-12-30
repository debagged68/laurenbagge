'use client';
import Image from 'next/image';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import type { Photo, siteConfig } from '../content/site';

type Config=typeof siteConfig.instagramCarousel;
export function InstagramCarousel({photos,config}:{photos:Photo[];config:Config}){
  const viewport=useRef<HTMLDivElement>(null),group=useRef<HTMLDivElement>(null);
  const [paused,setPaused]=useState(false),[hover,setHover]=useState(false),[focused,setFocused]=useState(false),[visible,setVisible]=useState(false),[reduced,setReduced]=useState(false);
  const liveContainer=useRef<HTMLDivElement>(null);
  const [liveEnabled,setLiveEnabled]=useState(false),[liveReady,setLiveReady]=useState(false),[liveFailed,setLiveFailed]=useState(false);
  const widgetId=config.widgetId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(config.widgetId)?config.widgetId:undefined;
  const preferenceKey='instagram-feed-enabled';
  useEffect(()=>{
    try {setLiveEnabled(sessionStorage.getItem(preferenceKey)==='yes');}catch { /* Storage may be blocked. */ }
  },[]);
  const enableLive=()=>{
    try {sessionStorage.setItem(preferenceKey,'yes');}catch { /* Consent remains valid for this page. */ }
    setLiveEnabled(true);
  };
  const disableLive=()=>{
    try {sessionStorage.removeItem(preferenceKey);}catch { /* Storage may be blocked. */ }
    // Reload to remove the already-executed third-party platform script.
    window.location.reload();
  };
  useEffect(()=>{
    const element=liveContainer.current;
    if(!widgetId||!liveEnabled||liveReady||!element)return;
    const check=()=>{
      // Wait for visible feed media rather than treating the platform script itself as a successful load.
      const large=(node:Element)=>{const rect=node.getBoundingClientRect();return rect.width>=80&&rect.height>=80;};
      const containsMedia=(root:Element|ShadowRoot):boolean=>{
        if(Array.from(root.querySelectorAll('img')).some(img=>img.complete&&img.naturalWidth>0&&large(img))
          ||Array.from(root.querySelectorAll('iframe')).some(large)
          ||Array.from(root.querySelectorAll<HTMLElement>('[style*="background-image"]')).some(node=>large(node)&&node.style.backgroundImage.includes('url(')))return true;
        // Elfsight renders its live posts inside an open shadow root. Ordinary DOM queries miss them.
        return Array.from(root.querySelectorAll('*')).some(node=>node.shadowRoot!==null&&containsMedia(node.shadowRoot));
      };
      const hasMedia=containsMedia(element);
      if(hasMedia){setLiveReady(true);setLiveFailed(false);}
    };
    const observer=new MutationObserver(check);
    observer.observe(element,{childList:true,subtree:true,attributes:true});
    element.addEventListener('load',check,true);
    const timer=window.setInterval(check,1000);
    check();
    return()=>{observer.disconnect();element.removeEventListener('load',check,true);window.clearInterval(timer);};
  },[widgetId,liveEnabled,liveReady]);
  const moving=photos.length>1&&!liveReady;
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
      {widgetId&&<button type="button" onClick={liveEnabled?disableLive:enableLive}>{liveEnabled?config.disableLiveLabel:config.enableLiveLabel}</button>}
      <a href={config.profileUrl} className="instagram-profile">{config.profileLabel} ↗</a>
    </div></div>
    {widgetId&&<p className="instagram-preview shell">{config.liveNotice}</p>}
    {widgetId&&liveEnabled&&<div className="shell" ref={liveContainer}>
      <Script id="elfsight-platform" src="https://elfsightcdn.com/platform.js" strategy="afterInteractive" onError={()=>setLiveFailed(true)}/>
      <div className={`elfsight-app-${widgetId}`} data-elfsight-app-lazy="" />
      {!liveReady&&<p role="status">{liveFailed?config.liveUnavailableLabel:config.liveLoadingLabel}</p>}
    </div>}
    {!liveReady&&photos.length>0&&<div className="instagram-viewport shell" ref={viewport} onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true);}} onPointerLeave={()=>setHover(false)} onPointerDown={()=>setPaused(true)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} aria-label={config.heading+' photos'}>
      <div className="instagram-track">{Array.from({length:moving&&!reduced?4:1},(_,copy)=><div className="instagram-group" key={copy} ref={copy===0?group:undefined} aria-hidden={copy!==0||undefined}>
        {photos.map(photo=><figure key={photo.src} className="instagram-tile"><a href={photo.sourceUrl} tabIndex={copy===0?0:-1} aria-label={photo.alt+' — Instagram'}><Image src={photo.src} alt={copy===0?photo.alt:''} width={photo.width} height={photo.height} sizes="(max-width: 650px) 56vw, 320px" unoptimized={photo.src.startsWith('/api/media/')}/></a>{photo.credit&&<figcaption>{photo.credit}</figcaption>}</figure>)}
      </div>)}</div>
    </div>}
    {!liveReady&&photos.some(p=>p.reviewOnly)&&<p className="instagram-preview shell">{config.previewLabel}</p>}
  </section>;
}
