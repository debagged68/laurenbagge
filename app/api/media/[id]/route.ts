import { authenticated } from '../../../../lib/cms/auth';
import { getPhoto, isPublishedPhoto } from '../../../../lib/cms/media';
import { mediaId } from '../../../../lib/cms/model';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mediaId.test(id)) return new Response(null, { status: 404 });
  try {
    if (!(await isPublishedPhoto(id)) && !(await authenticated())) return new Response(null, { status: 404 });
    const data = await getPhoto(id);
    if (!data) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response(null, { status: 503 }); }
}
