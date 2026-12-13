import crypto from 'crypto';
import { cookies } from 'next/headers';
import { ObjectId } from 'mongodb';
import { col } from './db';

const getSecret = () => {
  const secret = process.env.USER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error('USER_SESSION_SECRET must be configured');
  return secret;
};

const hmac = (payload) =>
  crypto.createHmac('sha256', getSecret()).update(String(payload)).digest('hex');

const safeEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  return bufA.length > 0 && bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

/** Create a signed user session cookie token (valid 7 days). */
export function makeUserToken(userId) {
  const exp = Date.now() + 864e5 * 7;
  const payload = `${String(userId)}.${exp}`;
  return `${payload}.${hmac(`user:${payload}`)}`;
}

/** Verify a signed user session cookie token and return userId or null. */
export function verifyUserToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!userId || !exp || exp < Date.now()) return null;
  const expected = hmac(`user:${userId}.${expStr}`);
  return safeEqual(sig, expected) ? userId : null;
}

/** Read and verify the logged-in user from request cookies or Next.js headers(). */
export async function getAuthUser(req) {
  try {
    const rawCookie = req?.cookies?.get('user')?.value ?? cookies().get('user')?.value;
    const userId = verifyUserToken(rawCookie);
    if (!userId) return null;

    let oid;
    try {
      oid = new ObjectId(userId);
    } catch {
      return null;
    }

    const users = await col('users');
    const u = await users.findOne({ _id: oid }, { projection: { password: 0 } });
    return u ? { ...u, _id: u._id.toString() } : null;
  } catch {
    return null;
  }
}

/** Create a signed email-verification proof token (valid 30 minutes). */
export function makeVerificationProof(email, purpose = 'signup', ttlMs = 30 * 60 * 1000) {
  const cleanEmail = String(email).toLowerCase().trim();
  const exp = Date.now() + ttlMs;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${cleanEmail}|${purpose}|${exp}|${nonce}`;
  const sig = hmac(`verify:${payload}`);
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
}

/** Verify an email-verification proof token and return parsed payload or null. */
export function verifyVerificationProof(token, expectedEmail, expectedPurpose = 'signup') {
  try {
    if (!token || typeof token !== 'string') return null;
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split('|');
    if (parts.length !== 5) return null;
    const [email, purpose, expStr, nonce, sig] = parts;
    const exp = Number(expStr);
    if (!email || !purpose || !exp || exp < Date.now()) return null;
    if (expectedEmail && email !== String(expectedEmail).toLowerCase().trim()) return null;
    if (expectedPurpose && purpose !== expectedPurpose) return null;
    const expectedSig = hmac(`verify:${email}|${purpose}|${expStr}|${nonce}`);
    if (!safeEqual(sig, expectedSig)) return null;
    return { email, purpose, exp, nonce };
  } catch {
    return null;
  }
}

/** Create a deterministic signed token for viewing a specific order link safely. */
export function makeOrderToken(orderId) {
  if (!orderId) return '';
  return hmac(`order:${String(orderId)}`);
}

/** Verify an order access token. */
export function verifyOrderToken(token, orderId) {
  if (!token || !orderId) return false;
  return safeEqual(token, makeOrderToken(orderId));
}
