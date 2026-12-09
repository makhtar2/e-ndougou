import 'server-only';
import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { sql } from '@/lib/db';

const COOKIE_NAME = 'admin_session';
const SESSION_DAYS = 7;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error('AUTH_SECRET manquant.');
  return s;
}

function sign(value: string): string {
  return createHmac('sha256', secret()).update(value).digest('base64url');
}

/** Hache un mot de passe (scrypt + sel aléatoire), au format "sel:hachage". */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

interface SessionPayload {
  email: string;
  exp: number;
}

function encodeSession(email: string): string {
  const payload: SessionPayload = { email, exp: Date.now() + SESSION_DAYS * 86_400_000 };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${body}.${sign(body)}`;
}

/** Vérifie la signature et l'expiration d'un jeton de session (sûr pour le proxy). */
export function decodeSession(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig || sign(body) !== sig) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (typeof payload.email !== 'string' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

export async function createSessionCookie(email: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeSession(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<{ email: string } | null> {
  const store = await cookies();
  return decodeSession(store.get(COOKIE_NAME)?.value);
}

export { COOKIE_NAME };

interface AdminRow {
  email: string;
  password_hash: string;
}

export async function findAdminByEmail(email: string): Promise<AdminRow | undefined> {
  const rows = await sql<AdminRow>`
    select email, password_hash from admin_users where email = ${email} limit 1
  `;
  return rows[0];
}

export async function updateAdminPassword(email: string, password: string): Promise<void> {
  await sql`update admin_users set password_hash = ${hashPassword(password)} where email = ${email}`;
}
