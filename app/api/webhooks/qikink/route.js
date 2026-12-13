import crypto from 'crypto';
import { col, now } from '@/lib/db';
import { NextResponse } from 'next/server';
import { sendMail, shippingUpdateMail, deliveryMail, sendAdminAlert } from '@/lib/mail';

export const dynamic = 'force-dynamic';

// Point Qikink's webhook at /api/webhooks/qikink?secret=QIKINK_WEBHOOK_SECRET.
export async function POST(req) {
  try {
    const secret = process.env.QIKINK_WEBHOOK_SECRET;
    const provided = new URL(req.url).searchParams.get('secret') || req.headers.get('x-qikink-secret') || '';

    if (!secret) return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    {
      const a = Buffer.from(provided);
      const b = Buffer.from(secret);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({}, { status: 401 });
      }
    }

    const b = await req.json();
    const st = String(b.status || '').toLowerCase();
    const trackingUrl = b.tracking_url || b.awb_url || null;
    const rawOrderNumber = String(b.order_number || '').trim();
    const strippedOrderNumber = rawOrderNumber.replace(/^\d+_/, '');

    if (!rawOrderNumber) {
      return NextResponse.json({ error: 'order_number missing' }, { status: 400 });
    }

    const orders = await col('orders');
    const order = await orders.findOne({
      number: { $in: [rawOrderNumber, strippedOrderNumber] },
    });
    if (!order) {
      return NextResponse.json({ ok: true, ignored: 'Order not found' });
    }

    const nextStatus = st.includes('deliver')
      ? 'delivered'
      : st.includes('ship') || st.includes('dispatch')
      ? 'shipped'
      : st.includes('cancel') || st.includes('rto')
      ? 'cancelled'
      : order.status;

    await orders.updateOne(
      { id: order.id },
      {
        $set: {
          qikink_status: st,
          tracking_url: trackingUrl || order.tracking_url || null,
          status: nextStatus,
          qikink_updated_at: now(),
        },
      }
    );

    const updatedOrder = {
      ...order,
      qikink_status: st,
      tracking_url: trackingUrl || order.tracking_url || null,
      status: nextStatus,
    };

    if (nextStatus === 'shipped' && !order.shipping_email_sent) {
      const mail = shippingUpdateMail(updatedOrder);
      const mailRes = await sendMail(order.email, mail.subject, mail.html, { text: mail.text });
      await orders.updateOne(
        { id: order.id },
        {
          $set: {
            shipping_email_sent: mailRes.ok,
            email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
            email_provider: mailRes.provider || 'none',
            email_error: mailRes.ok ? null : mailRes.error || null,
          },
        }
      );
    } else if (nextStatus === 'delivered' && !order.delivery_email_sent) {
      const mail = deliveryMail(updatedOrder);
      const mailRes = await sendMail(order.email, mail.subject, mail.html, { text: mail.text });
      await orders.updateOne(
        { id: order.id },
        {
          $set: {
            delivery_email_sent: mailRes.ok,
            email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
            email_provider: mailRes.provider || 'none',
            email_error: mailRes.ok ? null : mailRes.error || null,
          },
        }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Qikink webhook error:', e);
    sendAdminAlert('Qikink Webhook Error', e?.stack || e?.message || String(e)).catch(() => {});
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
