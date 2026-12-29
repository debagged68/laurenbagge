'use client';
import { useState } from 'react';
export function CampaignLink({url,pages}:{url:string;pages:{path:string;label:string}[]}){
  const [source,setSource]=useState('instagram'),[campaign,setCampaign]=useState(''),[page,setPage]=useState('/'),[copied,setCopied]=useState('');
  const valid=/^[a-z0-9][a-z0-9._-]{0,79}$/;
  let link='';
  try{if(valid.test(source)&&(!campaign||valid.test(campaign))){const u=new URL(page,url);u.searchParams.set('utm_source',source);if(campaign)u.searchParams.set('utm_campaign',campaign);link=u.href;}}catch{}
  return <section className="studio-panel"><h2>Track a campaign link</h2><p>Use a tagged link in social bios, promotional posts or outreach so originating traffic is identifiable even when an app hides its referral.</p><div className="studio-two">
    <label className="studio-field">Landing page<select value={page} onChange={e=>{setPage(e.target.value);setCopied('');}}>{pages.map(p=><option key={p.path} value={p.path}>{p.label}</option>)}</select></label>
    <label className="studio-field">Source<input value={source} onChange={e=>{setSource(e.target.value.toLowerCase());setCopied('');}} placeholder="instagram"/></label>
    <label className="studio-field">Campaign (optional)<input value={campaign} onChange={e=>{setCampaign(e.target.value.toLowerCase());setCopied('');}} placeholder="recital-promotion"/></label>
  </div><label className="studio-field">Tagged URL<input readOnly value={link} onFocus={e=>e.target.select()}/></label><button className="studio-primary" disabled={!link} onClick={async()=>{try{await navigator.clipboard.writeText(link);setCopied('Link copied.');}catch{setCopied('Select and copy the URL manually.');}}}>Copy link</button>{copied&&<p role="status">{copied}</p>}{!link&&<p>Use lowercase letters, numbers, hyphens or underscores in the source and campaign.</p>}</section>;
}
