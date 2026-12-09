import {NextResponse} from 'next/server';
import {col} from '@/lib/db';
import crypto from 'crypto';

const KEY_LEN = 64;
const verify = (password, stored) => {
  const [salt, key] = String(stored).split(':');
  const derived = crypto.scryptSync(password, salt, KEY_LEN).toString('hex');
  return derived === key;
};

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) return NextResponse.json({ error: 'email and password required' }, { status: 400 });
    const c = await col('users');
    const user = await c.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !verify(String(password), user.password)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    const r = NextResponse.json({ _id: user._id.toString(), name: user.name, email: user.email });
    r.cookies.set('user', user._id.toString(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 604800 });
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
