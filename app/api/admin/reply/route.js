import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { sendMail, adminReplyMail } from '@/lib/mail';

export async function POST(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, name, subject, message, imageUrl } = await req.json();
    if (!email || !message) {
      return NextResponse.json({ error: 'Email and message are required' }, { status: 400 });
    }

    const emailSubject = subject || 'Update regarding your request - BM2 Sipware';
    const mail = adminReplyMail({ name, message, imageUrl });

    const res = await sendMail(email, emailSubject, mail.html, { text: mail.text });
    if (!res.ok) {
      return NextResponse.json({ error: res.error || 'Failed to send email' }, { status: 500 });
    }
    if (!res.ok) {
      return NextResponse.json({ error: res.error || 'Failed to send email' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
