import {NextResponse} from 'next/server';
import {col} from '@/lib/db';

export async function POST(req) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanCode = String(code).trim();

    const codesCol = await col('verificationCodes');
    const record = await codesCol.findOne({ email: cleanEmail });

    if (!record || record.code !== cleanCode) {
      return NextResponse.json({ error: 'Invalid or expired verification code' }, { status: 400 });
    }

    await codesCol.deleteOne({ email: cleanEmail });

    return NextResponse.json({ success: true, verified: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
