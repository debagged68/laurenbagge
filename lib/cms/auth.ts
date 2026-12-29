import 'server-only';
import { createHmac, timingSafeEqual, scryptSync, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { ownerEnabled, region, tableName } from './store';

export const cookieName = '__Host-lauren-studio';
const ttl = 8 * 60 * 60;
type Secret = { passwordHash: string; sessionSecret: string };
let cached: { value: Secret; expires: number } | undefined;
export function studioConfigured() {
  return ownerEnabled && !!tableName && !!process.env.CMS_OWNER_SECRET_ARN;
}
async function secret(): Promise<Secret> {
  if (!studioConfigured()) throw new Error('Owner studio is not configured.');
  if (cached && cached.expires > Date.now()) return cached.value;
  const client = new SecretsManagerClient({ region });
  const r = await client.send(new GetSecretValueCommand({ SecretId: process.env.CMS_OWNER_SECRET_ARN }));
  const value = JSON.parse(r.SecretString ?? '{}') as Secret;
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(value.passwordHash) || !/^[a-f0-9]{64}$/.test(value.sessionSecret)) throw new Error('Owner secret is invalid.');
  cached = { value, expires: Date.now() + 60_000 };
  return value;
}
function equal(a: string, b: string) {
  const aa = Buffer.from(a), bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
export async function passwordValid(password: string) {
  if (password.length > 256 || password.length < 12) return false;
  const s = await secret();
  const [salt, hash] = s.passwordHash.split(':');
  return equal(scryptSync(password, Buffer.from(salt, 'hex'), 64).toString('hex'), hash);
}
const sign = (payload: string, key: string) => createHmac('sha256', Buffer.from(key, 'hex')).update(payload).digest('base64url');
export async function issueSession() {
  const s = await secret();
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + ttl, nonce: randomBytes(16).toString('hex') })).toString('base64url');
  const cookie = await cookies();
  cookie.set(cookieName, payload + '.' + sign(payload, s.sessionSecret), { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: ttl });
}
export async function authenticated() {
  if (!studioConfigured()) return false;
  try {
    const token = (await cookies()).get(cookieName)?.value;
    if (!token || token.length > 400) return false;
    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra) return false;
    if (!equal(signature, sign(payload, (await secret()).sessionSecret))) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof data.exp === 'number' && data.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}
export async function clearSession() {
  (await cookies()).set(cookieName, '', { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 0 });
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const host = request.headers.get('host');
    return new URL(origin).host === host && request.headers.get('sec-fetch-site') !== 'cross-site';
  } catch { return false; }
}
