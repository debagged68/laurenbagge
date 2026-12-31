'use client';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { siteConfig } from '../content/site';

type Config=typeof siteConfig.instagramCarousel;
const preferenceKey='instagram-feed-enabled';

function readPreference(){
  try {const saved=localStorage.getItem(preferenceKey);if(saved==='yes'||saved==='no')return saved;}catch { /* Storage may be blocked. */ }
  try {return sessionStorage.getItem(preferenceKey);}catch {return null;}
}
function savePreference(value:'yes'|'no'){
  try {localStorage.setItem(preferenceKey,value);}catch { /* Storage may be blocked. */ }
  try {sessionStorage.setItem(preferenceKey,value);}catch { /* Storage may be blocked. */ }
}

// Store only the visitor's choice, not an analytics identifier.
export function InstagramPrivacyControl({config}:{config:Config}){
  return <button className="button" type="button" onClick={()=>{savePreference('no');window.location.reload();}}>{config.disableLiveLabel}</button>;
}

export function InstagramCarousel({config}:{config:Config}){
  const pathname=usePathname();
  // Do not mount the widget (or its third-party script) on excluded routes.
  if(!pathname||config.excludedPaths.includes(pathname.replace(/\/+$/,'')||'/'))return null;
  return <InstagramFeed config={config}/>;
}

function InstagramFeed({config}:{config:Config}){
  const container=useRef<HTMLDivElement>(null);
  const [enabled,setEnabled]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
  const [reducedMotion,setReducedMotion]=useState(false);
  const widgetId=config.widgetId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(config.widgetId)?config.widgetId:undefined;
  useEffect(()=>{
    const preference=readPreference();
    setEnabled(preference==='yes'||(preference!=='no'&&config.widgetCookiesDisabled));
  },[config.widgetCookiesDisabled]);
  const enable=()=>{savePreference('yes');setEnabled(true);};
  useEffect(()=>{
    const element=container.current;
    if(!widgetId||!enabled||ready||!element)return;
    const inspect=(root:Element|ShadowRoot):boolean=>{
      // Elfsight encapsulates its feed in an open shadow root. Style the
      // actual widget in place, without copying or intercepting its content.
      if(root instanceof ShadowRoot&&!root.querySelector('style[data-lauren-feed-style]')){
        const style=document.createElement('style');
        style.dataset.laurenFeedStyle='';
        style.textContent=config.widgetCss.join('\n');
        root.append(style);
      }
      const media=Array.from(root.querySelectorAll('img')).some(img=>{
        const r=img.getBoundingClientRect();
        return img.complete&&img.naturalWidth>0&&r.width>=80&&r.height>=80;
      });
      return Array.from(root.querySelectorAll('*')).reduce((found,node)=>{
        const nested=node.shadowRoot?inspect(node.shadowRoot):false;
        return found||nested;
      },media);
    };
    const check=()=>{if(inspect(element)){setReady(true);setFailed(false);}};
    const observer=new MutationObserver(check);
    observer.observe(element,{childList:true,subtree:true});
    // Mutations and image load events inside shadow roots do not necessarily
    // reach the host; poll only while the widget is being initialised.
    element.addEventListener('load',check,true);
    const interval=window.setInterval(check,500);
    check();
    return()=>{observer.disconnect();element.removeEventListener('load',check,true);window.clearInterval(interval);};
  },[widgetId,enabled,ready,config.widgetCss]);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReducedMotion(media.matches);
    update();media.addEventListener('change',update);
    return()=>media.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    const element=container.current;
    if(!element||!ready||reducedMotion||!config.autoScrollMs)return;
    let visible=false, direction:'next'|'previous'='next';
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.25});
    observer.observe(element);
    // Advance the widget via its actual visible navigation controls, not
    // by duplicating slides. Reverse at either end of the finite carousel.
    const timer=window.setInterval(()=>{
      if(!visible||document.hidden||element.matches(':hover')||element.contains(document.activeElement))return;
      // The widget can replace or nest shadow roots during updates. Find its
      // current navigation control rather than keeping a stale reference.
      const findIn=(root:Element|ShadowRoot,selector:string):HTMLElement|null=>{
        const direct=root.querySelector<HTMLElement>(selector);
        if(direct)return direct;
        for(const node of root.querySelectorAll('*'))if(node.shadowRoot){const nested=findIn(node.shadowRoot,selector);if(nested)return nested;}
        return null;
      };
      const find=(side:'next'|'previous')=>findIn(element,'.es-carousel-arrow-control-container-'+side);
      const available=(button:HTMLElement|null)=>!!button && button.getAttribute('aria-disabled')!=='true' && !button.hasAttribute('disabled') && button.getBoundingClientRect().width>0 && getComputedStyle(button).visibility!=='hidden';
      let button=find(direction);
      if(!available(button)){direction=direction==='next'?'previous':'next';button=find(direction);}
      if(available(button))button?.click();
    },Math.max(3000,config.autoScrollMs));
    return()=>{observer.disconnect();window.clearInterval(timer);};
  },[ready,reducedMotion,config.autoScrollMs]);
  return <section className="instagram-section" aria-label={config.heading}>
    <div className="instagram-heading shell">
      <h2>{config.heading}</h2>
      <div className="instagram-controls">
        {widgetId&&!enabled&&<button type="button" onClick={enable}>{config.widgetCookiesDisabled?config.enableCookieFreeLabel:config.enableLiveLabel}</button>}
        <a href={config.profileUrl} className="instagram-profile button">{config.profileLabel} ↗</a>
      </div>
    </div>
    {widgetId&&enabled&&<div className="shell" ref={container} aria-busy={!ready&&!failed}>
      <style>{config.widgetCss.join('\n')}</style>
      <Script id="elfsight-platform" src="https://elfsightcdn.com/platform.js" strategy="afterInteractive" onError={()=>setFailed(true)}/>
      <div className={`elfsight-app-${widgetId}`} data-elfsight-app-lazy="" />
      {!ready&&<p role="status" className="instagram-preview">{failed?config.liveUnavailableLabel:config.liveLoadingLabel}</p>}
    </div>}
  </section>;
}
