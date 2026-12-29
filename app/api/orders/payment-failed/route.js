import { NextResponse } from 'next/server';
import { col, one, now } from '@/lib/db';
import { sendMail, paymentFailedMail, sendAdminAlert } from '@/lib/mail';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { id, reason } = await req.json();
    if (!id) return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });

    const ordersCol = await col('orders');
    const o = await one('orders', { id });
    if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    if (o.payment_status === 'paid') {
      return NextResponse.json({ ok: true });
    }

    const failReason = reason || 'Payment window was closed before completion.';
    await ordersCol.updateOne(
      { id },
      { $set: { payment_status: 'pending', payment_error: failReason, updated_at: now() } }
    );

    if (o.email && !o.payment_failed_email_sent) {
      try {
        const failMail = paymentFailedMail(o, failReason);
        const mailRes = await sendMail(o.email, failMail.subject, failMail.html, { text: failMail.text });
        if (mailRes.ok) {
          await ordersCol.updateOne({ id }, { $set: { payment_failed_email_sent: true } });
        }
      } catch (mailErr) {
        console.error('Failed to send payment pending email:', mailErr);
      }
    }

    sendAdminAlert(
      `Payment Pending / Dismissed (#${o.number})`,
      `Customer ${o.name} (${o.email}, ${o.phone}) dismissed or failed payment for Order #${o.number} (Total: ₹${o.total}).\nReason: ${failReason}`
    ).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Payment failed endpoint error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
