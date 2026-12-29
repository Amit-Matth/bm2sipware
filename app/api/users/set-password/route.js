import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import crypto from 'crypto';
import { getAuthUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

const SALT_LEN = 16;
const KEY_LEN = 64;

const hashPassword = (password) => {
  const salt = crypto.randomBytes(SALT_LEN).toString('hex');
  const key = crypto.scryptSync(password, salt, KEY_LEN);
  return salt + ':' + key.toString('hex');
};

export async function POST(req) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { password } = body || {};
    if (!password || String(password).length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    const usersCol = await col('users');
    await usersCol.updateOne(
      { _id: new ObjectId(authUser._id) },
      { $set: { password: hashPassword(String(password)), updated_at: now() } }
    );

    return NextResponse.json({ success: true, message: 'Password set successfully!' });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Failed to set password' }, { status: 500 });
  }
}
