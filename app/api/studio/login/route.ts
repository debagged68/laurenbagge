import { NextResponse } from 'next/server';
import { issueSession, passwordValid, sameOrigin, studioConfigured } from '../../../../lib/cms/auth';
import { allowLoginAttempt } from '../../../../lib/cms/store';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!studioConfigured()) return NextResponse.json({ error: 'Studio not configured.' }, { status: 503 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  try {
    if (!(await allowLoginAttempt())) return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
    const value = await request.json();
    if (typeof value.password !== 'string' || !(await passwordValid(value.password))) return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
    await issueSession();
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Sign-in temporarily unavailable.' }, { status: 503 }); }
}
