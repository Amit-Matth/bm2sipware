import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import crypto from 'crypto';
import { verifyVerificationProof } from '@/lib/auth';

const SALT_LEN = 16;
const KEY_LEN = 64;

const hashPassword = (password) => {
  const salt = crypto.randomBytes(SALT_LEN).toString('hex');
  const key = crypto.scryptSync(password, salt, KEY_LEN);
  return salt + ':' + key.toString('hex');
};

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password, newPassword, verificationToken } = body || {};
    const cleanEmail = String(email || '').toLowerCase().trim();
    const pass = newPassword || password;

    if (!cleanEmail || !pass || !verificationToken) {
      return NextResponse.json({ error: 'Email, verification token, and new password are required.' }, { status: 400 });
    }
    if (String(pass).length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    const proof = verifyVerificationProof(verificationToken, cleanEmail, 'reset');
    if (!proof) {
      return NextResponse.json(
        { error: 'Verification code proof is invalid or expired. Please request a new code.' },
        { status: 403 }
      );
    }

    const users = await col('users');
    const user = await users.findOne({ email: cleanEmail });
    if (!user) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    await users.updateOne(
      { _id: user._id },
      { $set: { password: hashPassword(String(pass)), updated_at: now() } }
    );

    return NextResponse.json({ success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Password reset failed' }, { status: 500 });
  }
}
