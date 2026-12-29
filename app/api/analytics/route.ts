import { NextResponse } from 'next/server';
import { analyticsEnabled } from '../../../lib/cms/store';
import { sameOrigin } from '../../../lib/cms/auth';
import { validateTraffic } from '../../../lib/cms/traffic-model';
import { recordTraffic } from '../../../lib/cms/traffic';
import { pages } from '../../../content/site';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!analyticsEnabled) return new Response(null, { status: 204 });
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (/bot|crawler|spider|headless|preview|facebookexternalhit/i.test(request.headers.get('user-agent') ?? '')) return new Response(null, { status: 204 });
  try {
    const text = await request.text();
    if (text.length > 2000) return new Response(null, { status: 413 });
    const event = validateTraffic(JSON.parse(text), ['/', ...pages.map(p => '/' + p.slug)]);
    if (!event) return new Response(null, { status: 400 });
    await recordTraffic(event);
    return new Response(null, { status: 204 });
  } catch { return NextResponse.json({ error: 'Analytics unavailable.' }, { status: 503 }); }
}
