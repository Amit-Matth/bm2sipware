import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import crypto from 'crypto';
import { makeUserToken } from '@/lib/auth';

const KEY_LEN = 64;
const verify = (password, stored) => {
  const [salt, key] = String(stored).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, KEY_LEN);
  const storedBuf = Buffer.from(key, 'hex');
  return derived.length === storedBuf.length && crypto.timingSafeEqual(derived, storedBuf);
};

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) return NextResponse.json({ error: 'email and password required' }, { status: 400 });
    const c = await col('users');
    const user = await c.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ error: 'No account found with this email. Please sign up.', code: 'USER_NOT_FOUND' }, { status: 404 });
    }
    if (!verify(String(password), user.password)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    const userId = user._id.toString();
    const r = NextResponse.json({ _id: userId, name: user.name, email: user.email });
    r.cookies.set('user', makeUserToken(userId), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 604800,
    });
    return r;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE() {
  const r = NextResponse.json({ ok: true });
  r.cookies.set('user', '', { path: '/', maxAge: 0 });
  return r;
}
