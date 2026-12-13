import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';
import {sendMail} from '@/lib/mail';

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const code = Math.floor(1000 + Math.random() * 9000).toString();

    const codesCol = await col('verificationCodes');
    await codesCol.updateOne(
      { email: cleanEmail },
      { $set: { code, created_at: now() } },
      { upsert: true }
    );

    await sendMail(
      cleanEmail,
      'Your Email Verification Code - BM2 Sipware',
      `<div style="font-family:sans-serif;padding:24px;background:#f8f9f6;border-radius:12px;">
         <h2 style="color:#29458f;margin-top:0;">Email Verification</h2>
         <p>Hello,</p>
         <p>Your verification code for BM2 Sipware is:</p>
         <div style="font-size:2rem;font-weight:800;letter-spacing:4px;color:#29458f;padding:12px 0;">${code}</div>
         <p>If you did not request this, please ignore this email.</p>
       </div>`
    );

    return NextResponse.json({ success: true, message: 'Verification code sent to your email inbox' });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
