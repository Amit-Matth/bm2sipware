import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import crypto from 'crypto';
import { makeUserToken, verifyVerificationProof } from '@/lib/auth';
import { sendMail, welcomeMail } from '@/lib/mail';
import { hit, clientIp } from '@/lib/rateLimit';

const SALT_LEN = 16;
const KEY_LEN = 64;

// kept as an export because other files may import it from here
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(SALT_LEN).toString('hex');
  const key = crypto.scryptSync(password, salt, KEY_LEN);
  return salt + ':' + key.toString('hex');
};

export async function POST(req) {
  try {
    let body;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    const { name, email, password, verificationToken } = body || {};

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }

    const gate = hit(`signup-ip:${clientIp(req)}`, { limit: 10, windowMs: 60 * 60 * 1000 });
    if (!gate.ok) {
      return NextResponse.json({ error: 'Too many sign-ups from this network. Please try again later.' }, { status: 429 });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).toLowerCase().trim();
    const pw = String(password);

    if (cleanName.length < 2 || cleanName.length > 40) {
      return NextResponse.json({ error: 'Enter your full name (2 to 40 characters).' }, { status: 400 });
    }
    if (pw.length < 8 || pw.length > 128 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
      return NextResponse.json({ error: 'Password must be 8 to 128 characters with at least one letter and one number.' }, { status: 400 });
    }
    if (!(body.termsAccepted || body.terms_accepted)) {
      return NextResponse.json({ error: 'Please accept the Terms & Conditions to continue.' }, { status: 400 });
    }

    // the email must have been verified: a valid proof token is REQUIRED
    const proof = verificationToken ? verifyVerificationProof(verificationToken, cleanEmail, 'signup') : null;
    if (!proof) {
      return NextResponse.json(
        { error: 'Email verification required or expired. Please verify your email code again.' },
        { status: 403 }
      );
    }

    const c = await col('users');
    const existing = await c.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const user = {
      name: cleanName,
      email: cleanEmail,
      email_verified: true,
      password: hashPassword(pw),
      terms_accepted: true,
      terms_accepted_at: now(),
      orders: [],
      created_at: now(),
    };
    const res = await c.insertOne(user);
    const userId = res.insertedId.toString();

    // don't make the customer wait for (or fail because of) the welcome email
    const welcome = welcomeMail(user.name);
    sendMail(cleanEmail, welcome.subject, welcome.html, { text: welcome.text }).catch(() => {});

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
    console.error('[signup]', e);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
