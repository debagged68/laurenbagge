'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
export function ContactForm({email,subtitle,intro,children}:{email:string;subtitle?:string;intro?:string;children?:ReactNode}) {
  const [status,setStatus]=useState(''),[error,setError]=useState(false),[busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); const form=e.currentTarget;setBusy(true);setStatus('');setError(false);
    try{
      const fields=Object.fromEntries(new FormData(form).entries());
      const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});
      const j=await r.json();
      if(!r.ok)throw new Error(j.error??'Message not sent.');
      form.reset();setStatus('Thank you. Your enquiry has been received.');
      window.dispatchEvent(new Event('lauren-contact-submitted'));
    } catch(e) {setError(true);setStatus(e instanceof Error?e.message:'Please email directly.');}finally{setBusy(false);}
  }
  return <section className="contact-region shell" aria-label="Professional enquiries">
    <div className="contact-address"><h2>{subtitle||'Get in touch'}</h2><p className="editorial-copy">{intro||'For bookings, performances and professional enquiries:'}</p><a className="button contact-email" href={'mailto:'+email}>{email}</a>{children}</div>
    <form className="contact-form" onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" maxLength={100} required/></label>
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
      <label>Subject<input name="subject" maxLength={160} required/></label>
      <label>Message<textarea name="message" maxLength={3000} rows={6} required/></label>
      <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <p className="privacy-note">Your information is used to respond to your enquiry. See our <a href="/privacy">privacy notice</a>.</p>
      <button className="button" disabled={busy}>{busy?'Sending…':'Send enquiry'}</button>
      {status&&<p className="contact-status" role={error?'alert':'status'}>{status}</p>}
    </form></section>;
}
