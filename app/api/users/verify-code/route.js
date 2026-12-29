import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { makeVerificationProof, makeUserToken } from '@/lib/auth';
import { hit, clientIp } from '@/lib/rateLimit';

const MAX_ATTEMPTS = 5;

const sameCode = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export async function POST(req) {
  try {
    let body;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    const { email, code, purpose = 'signup' } = body || {};
    const safePurpose = purpose === 'reset' ? 'reset' : (purpose === 'checkout' ? 'checkout' : (purpose === 'login' ? 'login' : 'signup'));

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    const gate = hit(`verify-ip:${clientIp(req)}`, { limit: 60, windowMs: 15 * 60 * 1000 });
    if (!gate.ok) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanCode = String(code).trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      return NextResponse.json({ error: 'Enter the 6-digit code from your email.' }, { status: 400 });
    }

    const codesCol = await col('verificationCodes');
    const record = await codesCol.findOne({ email: cleanEmail, purpose: safePurpose });

    if (!record) {
      return NextResponse.json({ error: 'No active verification code found. Please request a new code.' }, { status: 400 });
    }
    // expired or locked records are kept (not deleted) so the hourly send limit keeps counting
    if (!record.expires_at_ms || Date.now() > record.expires_at_ms) {
      return NextResponse.json({ error: 'Your verification code has expired. Please request a new one.' }, { status: 400 });
    }
    if ((record.attempts || 0) >= MAX_ATTEMPTS) {
      return NextResponse.json({ error: 'Too many wrong attempts. Please request a new code.' }, { status: 429 });
    }

    if (!sameCode(record.code, cleanCode)) {
      await codesCol.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      const left = MAX_ATTEMPTS - ((record.attempts || 0) + 1);
      if (left <= 0) {
        return NextResponse.json({ error: 'Too many wrong attempts. Please request a new code.' }, { status: 429 });
      }
      return NextResponse.json(
        { error: `That code isn’t right. ${left} attempt${left === 1 ? '' : 's'} left.` },
        { status: 400 }
      );
    }

    await codesCol.deleteOne({ _id: record._id });
    const verificationToken = makeVerificationProof(cleanEmail, safePurpose);

    let userId = null;
    try {
      const usersCol = await col('users');
      let user = await usersCol.findOne({ email: cleanEmail });
      if (user) {
        userId = user._id.toString();
        await usersCol.updateOne({ _id: user._id }, { $set: { email_verified: true } });
      } else if (safePurpose === 'login' || safePurpose === 'checkout') {
        const ins = await usersCol.insertOne({ email: cleanEmail, email_verified: true, created_at: Date.now() });
        userId = ins.insertedId.toString();
      }
    } catch (err) {
      console.error('User verify login error:', err);
    }

    const res = NextResponse.json({ success: true, verified: true, verificationToken });
    if (userId && (safePurpose === 'login' || safePurpose === 'checkout')) {
      res.cookies.set('user', makeUserToken(userId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 604800,
      });
    }
    return res;
  } catch (e) {
    console.error('[verify-code]', e);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
