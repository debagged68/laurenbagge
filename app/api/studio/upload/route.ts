import { NextResponse } from 'next/server';
import { authenticated, sameOrigin } from '../../../../lib/cms/auth';
import { uploadPhoto } from '../../../../lib/cms/media';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!sameOrigin(request) || !(await authenticated())) return NextResponse.json({ error: 'Sign in required.' }, { status: 403 });
  try {
    if (Number(request.headers.get('content-length') || '0') > 5 * 1024 * 1024) return NextResponse.json({ error: 'Image too large.' }, { status: 413 });
    const file = (await request.formData()).get('photo');
    if (!(file instanceof File)) return NextResponse.json({ error: 'Select an image.' }, { status: 400 });
    return NextResponse.json(await uploadPhoto(file));
  } catch { return NextResponse.json({ error: 'Unable to upload. Check image size, type and photo storage configuration.' }, { status: 400 }); }
}
