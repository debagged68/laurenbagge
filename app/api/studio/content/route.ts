import { NextResponse } from 'next/server';
import { authenticated, sameOrigin } from '../../../../lib/cms/auth';
import { records, saveContent } from '../../../../lib/cms/store';
import { isContentKey, validateContent, canPublish } from '../../../../lib/cms/model';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!(await authenticated())) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  try { return NextResponse.json(await records(), { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ error: 'Storage unavailable.' }, { status: 503 }); }
}
export async function POST(request: Request) {
  if (!sameOrigin(request) || !(await authenticated())) return NextResponse.json({ error: 'Sign in required.' }, { status: 403 });
  try {
    const { key, version, action, content } = await request.json();
    if (typeof key !== 'string' || !isContentKey(key) || !Number.isSafeInteger(version) || version < 0 || !['save','publish','unpublish'].includes(action)) throw new Error('Invalid edit.');
    if (key === 'home' && action === 'unpublish') throw new Error('The home page cannot be unpublished.');
    const draft = validateContent(key, content);
    if (action === 'publish' && key !== 'home' && !canPublish(draft)) throw new Error('Approve or remove all review-only photos before publishing.');
    const result = await saveContent(key, draft, version, action);
    if (!result) return NextResponse.json({ error: 'Another edit was saved. Reload before continuing.' }, { status: 409 });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save.';
    if (/Exception|credential|access denied|CMS_TABLE|network/i.test(message)) return NextResponse.json({ error: 'Content storage unavailable.' }, { status: 503 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
