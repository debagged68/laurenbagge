import { NextResponse } from 'next/server';
import { clearSession, sameOrigin } from '../../../../lib/cms/auth';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  await clearSession();
  return NextResponse.json({ ok: true });
}
