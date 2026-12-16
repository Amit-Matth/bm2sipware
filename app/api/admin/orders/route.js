import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { col, list, one, now } from '@/lib/db';
import { fulfil } from '@/lib/fulfil';
import { sendMail, shippingUpdateMail, deliveryMail, refundMail } from '@/lib/mail';

export async function GET() {
  if (!isAdmin()) return NextResponse.json({}, { status: 401 });
  return NextResponse.json(await list('orders', {}, { created_at: -1 }, 200));
}

export async function PATCH(req) {
  if (!isAdmin()) return NextResponse.json({}, { status: 401 });
  const { id, status, retryQikink, cod_paid, refunded, tracking_url } = await req.json();
  const orders = await col('orders');
  const existing = await one('orders', { id });
  if (!existing) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  if (retryQikink) {
    // Allow manual retry even if previous state was 'sending' or 'failed'
    if (existing.qikink_status !== 'sent') {
      await orders.updateOne({ id }, { $set: { qikink_status: 'retry_pending' } });
    }
    await fulfil({ ...existing, qikink_status: existing.qikink_status === 'sent' ? 'sent' : 'retry_pending' });
  }

  const patch = {};
  if (status) patch.status = status;
  if (cod_paid) patch.payment_status = 'paid';
  if (refunded) {
    patch.payment_status = 'refunded';
    patch.refunded_at = now();
  }
  if (tracking_url !== undefined) patch.tracking_url = tracking_url || null;

  if (Object.keys(patch).length) {
    await orders.updateOne({ id }, { $set: patch });
  }

  const updated = { ...existing, ...patch };

  if (status === 'processing' && existing.status !== 'processing') {
    const processingHtml = `
      <div style="font-family:sans-serif;padding:24px;color:#111;max-width:600px;margin:0 auto;background:#f8fafc;border-radius:16px;">
        <h2 style="color:#2563eb;">Your Order is Now Processing &amp; Printing! 🎨</h2>
        <p>Hi ${updated.customer?.name || 'Customer'},</p>
        <p>Great news! Your order <b>#${updated.id || updated.number}</b> is now confirmed and actively processing in production.</p>
        <p>Your item is being prepared with care and will be dispatched shortly.</p>
        <a href="${siteUrl()}/order/${updated.id}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;border-radius:99px;text-decoration:none;font-weight:bold;margin-top:12px;">Track Your Order Status</a>
      </div>
    `;
    sendMail(updated.email, `Your Order #${updated.id} is Now Processing - BM2 Sipware`, processingHtml).catch(() => {});
  } else if (status === 'shipped') {
    const mail = shippingUpdateMail(updated);
    const mailRes = await sendMail(updated.email, mail.subject, mail.html, { text: mail.text });
    await orders.updateOne(
      { id },
      {
        $set: {
          shipping_email_sent: mailRes.ok,
          email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
        },
      }
    );
  } else if (status === 'delivered' && !existing.delivery_email_sent) {
    const mail = deliveryMail(updated);
    const mailRes = await sendMail(updated.email, mail.subject, mail.html, { text: mail.text });
    await orders.updateOne(
      { id },
      {
        $set: {
          delivery_email_sent: mailRes.ok,
          email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
        },
      }
    );
  }

  if (refunded && !existing.refund_email_sent) {
    const mail = refundMail(updated, updated.total);
    const mailRes = await sendMail(updated.email, mail.subject, mail.html, { text: mail.text });
    await orders.updateOne(
      { id },
      {
        $set: {
          refund_email_sent: mailRes.ok,
          email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
        },
      }
    );
  }

  return NextResponse.json({ ok: true });
}
