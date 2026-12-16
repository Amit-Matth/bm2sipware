import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { sendMail, verificationMail } from '@/lib/mail';

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_SENDS_PER_HOUR = 5;

export async function POST(req) {
  try {
    const { email, purpose = 'signup' } = await req.json();
    const safePurpose = purpose === 'reset' ? 'reset' : 'signup';

    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const usersCol = await col('users');
    const existingUser = await usersCol.findOne({ email: cleanEmail }, { projection: { _id: 1 } });

    if (safePurpose === 'signup' && existingUser) {
      return NextResponse.json({ error: 'This email is already registered. Please sign in instead.' }, { status: 409 });
    }
    if (safePurpose === 'reset' && !existingUser) {
      return NextResponse.json({ error: 'No account found with that email address.' }, { status: 404 });
    }

    const codesCol = await col('verificationCodes');
    const existingCode = await codesCol.findOne({ email: cleanEmail, purpose: safePurpose });
    const nowMs = Date.now();

    if (existingCode) {
      const lastSentMs = existingCode.last_sent_at_ms || 0;
      if (nowMs - lastSentMs < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (nowMs - lastSentMs)) / 1000);
        return NextResponse.json(
          { error: `Please wait ${waitSec}s before requesting another verification code.` },
          { status: 429 }
        );
      }

      const windowStart = existingCode.window_start_ms || nowMs;
      const withinWindow = nowMs - windowStart < WINDOW_MS;
      const sendCount = withinWindow ? (existingCode.send_count || 0) : 0;
      if (sendCount >= MAX_SENDS_PER_HOUR) {
        return NextResponse.json(
          { error: 'Too many verification code requests. Please try again in an hour.' },
          { status: 429 }
        );
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    console.log(`[BM2 Sipware Debug] Verification Code for ${cleanEmail} (${safePurpose}): ${code}`);
    const windowStartMs =
      existingCode && existingCode.window_start_ms && nowMs - existingCode.window_start_ms < WINDOW_MS
        ? existingCode.window_start_ms
        : nowMs;
    const nextSendCount =
      existingCode && existingCode.window_start_ms && nowMs - existingCode.window_start_ms < WINDOW_MS
        ? (existingCode.send_count || 0) + 1
        : 1;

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
          window_start_ms: windowStartMs,
          send_count: nextSendCount,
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
      provider: mailRes.provider,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
