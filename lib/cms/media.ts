import 'server-only';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { region, publicRecords } from './store';
import { contentPhotos, mediaId } from './model';

const bucket = process.env.CMS_BUCKET;
const s3 = new S3Client({ region });
export async function uploadPhoto(file: File) {
  if (!bucket) throw new Error('Photo storage is not configured.');
  if (file.size < 1 || file.size > 4 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Select a JPG, PNG or WebP image under 4 MB.');
  const input = Buffer.from(await file.arrayBuffer());
  const image = sharp(input, { limitInputPixels: 36_000_000, failOn: 'error' });
  const meta = await image.metadata();
  if (!['jpeg','png','webp'].includes(meta.format ?? '')) throw new Error('Unsupported image.');
  const { data, info } = await image.rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
  const id = randomBytes(16).toString('hex') + '.webp';
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: 'photos/' + id, Body: data, ContentType: 'image/webp' }));
  return { src: '/api/media/' + id, alt: '', width: info.width, height: info.height, credit: '', reviewOnly: true };
}
export async function isPublishedPhoto(id: string) {
  if (!mediaId.test(id)) return false;
  const all = await publicRecords();
  return all.some(r => r.published && contentPhotos(r.published).some(p => !p.reviewOnly && p.src === '/api/media/' + id));
}
export async function getPhoto(id: string) {
  if (!bucket || !mediaId.test(id)) return null;
  try {
    const result = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: 'photos/' + id }));
    return result.Body ? await result.Body.transformToByteArray() : null;
  } catch (error) { if (['NoSuchKey','NotFound'].includes((error as Error).name)) return null; throw error; }
}
