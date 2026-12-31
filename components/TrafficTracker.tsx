'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { labels } from '../content/site';
import { channelFor, sourceFor, type TrafficEvent } from '../lib/cms/traffic-model';

const preferenceKey = 'website-analytics-disabled';
let optedOutThisDocument: boolean | undefined;
function browserOptOut() {
  return navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}
function analyticsOptOut() {
  if (optedOutThisDocument !== undefined) return optedOutThisDocument;
  try { if (localStorage.getItem(preferenceKey) === 'yes') return true; } catch {}
  try { return sessionStorage.getItem(preferenceKey) === 'yes'; } catch { return false; }
}
function setAnalyticsOptOut(value: boolean) {
  optedOutThisDocument = value;
  try { localStorage.setItem(preferenceKey, value ? 'yes' : 'no'); } catch {}
  try { sessionStorage.setItem(preferenceKey, value ? 'yes' : 'no'); } catch {}
}
export function AnalyticsPrivacyControl() {
  const [state,setState] = useState<'off'|'on'|'browser'|null>(null);
  useEffect(()=>setState(browserOptOut()?'browser':analyticsOptOut()?'off':'on'),[]);
  if (state === null) return null;
  if (state === 'browser') return <span>{labels.analyticsBrowserPreference}</span>;
  return <button className="button" type="button" onClick={()=>{const disable=state==='on';setAnalyticsOptOut(disable);setState(disable?'off':'on');}}>{state==='on'?labels.disableAnalytics:labels.enableAnalytics}</button>;
}

export function TrafficTracker() {
  const path = usePathname();
  const visit = useRef<{ id: string; source: string; campaign: string } | null>(null);
  const last = useRef('');
  function send(kind: TrafficEvent['kind'], path: string) {
    if (!visit.current || browserOptOut() || analyticsOptOut()) return;
    const data = JSON.stringify({ id: crypto.randomUUID(), visit: visit.current.id, source: visit.current.source, campaign: visit.current.campaign, kind, path });
    // keepalive preserves outbound-click events when the visitor leaves immediately.
    fetch('/api/analytics', { method: 'POST', body: data, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  }
  useEffect(() => {
    if (browserOptOut()) return;
    if (!visit.current) {
      const q = new URLSearchParams(window.location.search);
      visit.current = { id: crypto.randomUUID(), ...sourceFor(document.referrer, location.origin, q.get('utm_source'), q.get('utm_campaign')) };
    }
    if (last.current !== path) { last.current = path; send('page', path); }
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || (event.type === 'auxclick' && event.button !== 1)) return;
      const a = event.target.closest('a');
      if (!a || a.hasAttribute('data-no-analytics')) return;
      const channel = channelFor(a.href);
      if (channel) send(channel, path);
    };
    const submitted=()=>send('form',path);
    window.addEventListener('lauren-contact-submitted',submitted);
    document.addEventListener('click', click, true);
    document.addEventListener('auxclick', click, true);
    return () => { window.removeEventListener('lauren-contact-submitted',submitted); document.removeEventListener('click', click, true); document.removeEventListener('auxclick', click, true); };
  }, [path]);
  return null;
}
