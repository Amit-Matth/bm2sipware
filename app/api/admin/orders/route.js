import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { col, list, one, now } from '@/lib/db';
import { fulfil } from '@/lib/fulfil';
import { sendMail, shippingUpdateMail, deliveryMail, refundMail, processingMail, orderStatusUpdateMail } from '@/lib/mail';

export async function GET() {
  if (!isAdmin()) return NextResponse.json({}, { status: 401 });
  const ordersList = await list('orders', {}, { created_at: -1 }, 200);
  try {
    const productsCol = await col('products');
    const allProducts = await productsCol.find({}).toArray();
    const syncedOrders = ordersList.map(o => {
      if (!Array.isArray(o.items)) return o;
      const items = o.items.map(i => {
        const p = allProducts.find(x =>
          (i.id && (String(x._id) === String(i.id) || String(x.id) === String(i.id))) ||
          (i.slug && x.slug === i.slug) ||
          (i.name && (x.title === i.name || x.name === i.name))
        );
        if (p && p.qikink_sku) {
          return { ...i, qikink_sku: p.qikink_sku };
        }
        return i;
      });
      return { ...o, items };
    });
    return NextResponse.json(syncedOrders);
  } catch {
    return NextResponse.json(ordersList);
  }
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
  const latestOrder = await one('orders', { id }) || updated;

  if (status && status !== existing.status && latestOrder.email) {
    if (status === 'processing' && !latestOrder.processing_email_sent) {
      const pMail = processingMail(latestOrder, latestOrder.qikink_order_id);
      const mailRes = await sendMail(latestOrder.email, pMail.subject, pMail.html, { text: pMail.text });
      if (mailRes.ok) {
        await orders.updateOne({ id }, { $set: { processing_email_sent: true } });
      }
    } else if (status === 'shipped') {
      const mail = shippingUpdateMail(latestOrder);
      const mailRes = await sendMail(latestOrder.email, mail.subject, mail.html, { text: mail.text });
      await orders.updateOne(
        { id },
        {
          $set: {
            shipping_email_sent: mailRes.ok,
            email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
          },
        }
      );
    } else if (status === 'delivered' && !latestOrder.delivery_email_sent) {
      const mail = deliveryMail(latestOrder);
      const mailRes = await sendMail(latestOrder.email, mail.subject, mail.html, { text: mail.text });
      await orders.updateOne(
        { id },
        {
          $set: {
            delivery_email_sent: mailRes.ok,
            email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
          },
        }
      );
    } else {
      // Any other status change (e.g. 'placed', 'cancelled', etc.) sends status update email
      const mail = orderStatusUpdateMail(latestOrder, status);
      await sendMail(latestOrder.email, mail.subject, mail.html, { text: mail.text });
    }
  }

  if (refunded && !existing.refund_email_sent) {
    const mail = refundMail(latestOrder, latestOrder.total);
    const mailRes = await sendMail(latestOrder.email, mail.subject, mail.html, { text: mail.text });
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
