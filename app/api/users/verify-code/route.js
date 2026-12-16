import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { makeVerificationProof } from '@/lib/auth';

const MAX_ATTEMPTS = 5;

export async function POST(req) {
  try {
    const { email, code, purpose = 'signup' } = await req.json();
    const safePurpose = purpose === 'reset' ? 'reset' : 'signup';

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanCode = String(code).trim();

    const codesCol = await col('verificationCodes');
    const record = await codesCol.findOne({ email: cleanEmail, purpose: safePurpose });
    console.log(`[BM2 Sipware Debug] Verifying code for ${cleanEmail} (${safePurpose}). Entered: "${cleanCode}", Stored: "${record?.code}"`);

    if (!record) {
      return NextResponse.json({ error: 'No active verification code found. Please request a new code.' }, { status: 400 });
    }

    if (!record.expires_at_ms || Date.now() > record.expires_at_ms) {
      await codesCol.deleteOne({ _id: record._id });
      return NextResponse.json({ error: 'Your verification code has expired. Please request a new one.' }, { status: 400 });
    }

    if ((record.attempts || 0) >= MAX_ATTEMPTS) {
      await codesCol.deleteOne({ _id: record._id });
      return NextResponse.json({ error: 'Too many incorrect attempts. Please request a new code.' }, { status: 429 });
    }

    if (record.code !== cleanCode) {
      const nextAttempts = (record.attempts || 0) + 1;
      if (nextAttempts >= MAX_ATTEMPTS) {
        await codesCol.deleteOne({ _id: record._id });
        return NextResponse.json(
          { error: 'Too many incorrect attempts. Please request a new verification code.' },
          { status: 429 }
        );
      }
      await codesCol.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      return NextResponse.json(
        { error: 'Invalid verification code. Please try again.' },
        { status: 400 }
      );
    }

    await codesCol.deleteOne({ _id: record._id });
    const verificationToken = makeVerificationProof(cleanEmail, safePurpose);

    return NextResponse.json({
      success: true,
      verified: true,
      verificationToken,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
