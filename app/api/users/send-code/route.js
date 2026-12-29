import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { sendMail, verificationMail } from '@/lib/mail';
import { hit, clientIp } from '@/lib/rateLimit';

const CODE_TTL_MS = 10 * 60 * 1000;      // code valid for 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000;    // 60 seconds between codes
const WINDOW_MS = 60 * 60 * 1000;        // 1 hour window
const MAX_SENDS_PER_HOUR = 5;            // per email + purpose

export async function POST(req) {
  try {
    let body;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }
    const { email, purpose = 'signup' } = body || {};
    const safePurpose = purpose === 'reset' ? 'reset' : (purpose === 'checkout' ? 'checkout' : (purpose === 'login' ? 'login' : 'signup'));

    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    // stop one IP from mass-mailing other people's inboxes
    const gate = hit(`sendcode-ip:${clientIp(req)}`, { limit: 20, windowMs: WINDOW_MS });
    if (!gate.ok) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const usersCol = await col('users');
    const existingUser = await usersCol.findOne({ email: cleanEmail }, { projection: { _id: 1 } });

    if (safePurpose === 'signup' && existingUser) {
      return NextResponse.json({ error: 'This email is already registered. Please sign in instead.' }, { status: 409 });
    }
    if ((safePurpose === 'login' || safePurpose === 'reset') && !existingUser) {
      return NextResponse.json({ error: 'No account found with that email address.' }, { status: 404 });
    }

    const codesCol = await col('verificationCodes');
    const existingCode = await codesCol.findOne({ email: cleanEmail, purpose: safePurpose });
    const nowMs = Date.now();

    let windowStart = nowMs;
    let sends = 0;
    if (existingCode) {
      const lastSentMs = existingCode.last_sent_at_ms || 0;
      if (nowMs - lastSentMs < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (nowMs - lastSentMs)) / 1000);
        return NextResponse.json(
          { error: `Please wait ${waitSec}s before requesting another verification code.` },
          { status: 429 }
        );
      }
      if (existingCode.window_start_ms && nowMs - existingCode.window_start_ms < WINDOW_MS) {
        windowStart = existingCode.window_start_ms;
        sends = existingCode.sends_in_window || 0;
      }
      if (sends >= MAX_SENDS_PER_HOUR) {
        const mins = Math.max(1, Math.ceil((windowStart + WINDOW_MS - nowMs) / 60000));
        return NextResponse.json(
          { error: `Too many codes requested. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` },
          { status: 429 }
        );
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await codesCol.updateOne(
      { email: cleanEmail, purpose: safePurpose },
      {
        $set: {
          email: cleanEmail,
          purpose: safePurpose,
          code,
          attempts: 0,
          created_at: now(),
          expires_at_ms: nowMs + CODE_TTL_MS,
          last_sent_at_ms: nowMs,
          window_start_ms: windowStart,
          sends_in_window: sends + 1,
        },
      },
      { upsert: true }
    );

    const tpl = verificationMail(code, safePurpose);
    const mailRes = await sendMail(cleanEmail, tpl.subject, tpl.html, { text: tpl.text });

    if (!mailRes.ok) {
      return NextResponse.json(
        { error: 'Could not deliver verification email right now. Please try again shortly.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code sent to your email inbox (valid for 10 minutes).',
      expiresInSeconds: Math.floor(CODE_TTL_MS / 1000),
    });
  } catch (e) {
    console.error('[send-code]', e);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
