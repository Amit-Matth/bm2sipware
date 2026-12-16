import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import crypto from 'crypto';
import { isAdmin } from '@/lib/admin';
import { makeUserToken, verifyVerificationProof } from '@/lib/auth';
import { sendMail, welcomeMail } from '@/lib/mail';

export const dynamic = 'force-dynamic';

const SALT_LEN = 16;
const KEY_LEN = 64;

/** Hash a plaintext password using Node's built-in crypto (no extra deps). */
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(SALT_LEN).toString('hex');
  const key = crypto.scryptSync(password, salt, KEY_LEN);
  return salt + ':' + key.toString('hex');
};

/** GET /api/users - list users (admin only). Passwords are excluded. */
export async function GET() {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const c = await col('users');
    const users = await c.find({}, { projection: { password: 0 } }).sort({ created_at: -1 }).toArray();
    return NextResponse.json(users.map(u => ({ ...u, _id: u._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

/** POST /api/users - register a new user (requires verified email proof). */
export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, password, verificationToken } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }
    if (String(password).length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (verificationToken) {
      const proof = verifyVerificationProof(verificationToken, cleanEmail, 'signup');
      if (!proof) {
        return NextResponse.json(
          { error: 'Email verification required or expired. Please verify your email code again.' },
          { status: 403 }
        );
      }
    }

    const c = await col('users');
    const existing = await c.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const user = {
      name: String(name).trim(),
      email: cleanEmail,
      email_verified: true,
      password: hashPassword(String(password)),
      terms_accepted: Boolean(body.termsAccepted || body.terms_accepted),
      terms_accepted_at: now(),
      orders: [],
      created_at: now(),
    };
    const res = await c.insertOne(user);
    const userId = res.insertedId.toString();

    const welcome = welcomeMail(user.name);
    await sendMail(cleanEmail, welcome.subject, welcome.html, { text: welcome.text });

    const r = NextResponse.json({
      _id: userId,
      name: user.name,
      email: user.email,
      orders: user.orders,
    });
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
