import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { fulfil } from '@/lib/fulfil';
import { sendMail, paymentFailedMail, refundMail, sendAdminAlert } from '@/lib/mail';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (!signature || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;
    const refundEntity = event?.payload?.refund?.entity;

    const razorpayOrderId =
      paymentEntity?.order_id ||
      orderEntity?.id ||
      refundEntity?.order_id ||
      null;
    const razorpayPaymentId = paymentEntity?.id || refundEntity?.payment_id || null;

    const orders = await col('orders');
    let order = null;
    if (razorpayOrderId) {
      order = await orders.findOne({ razorpay_order_id: razorpayOrderId });
    }
    if (!order && razorpayPaymentId) {
      order = await orders.findOne({ razorpay_payment_id: razorpayPaymentId });
    }
    if (!order && paymentEntity?.notes?.order_id) {
      order = await orders.findOne({ id: paymentEntity.notes.order_id });
    }

    if (!order) {
      return NextResponse.json({ ok: true, ignored: 'Order not found' });
    }

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const claimed = await orders.findOneAndUpdate(
        { id: order.id, payment_status: { $ne: 'paid' } },
        {
          $set: {
            payment_status: 'paid',
            razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id || null,
            paid_at: now(),
            webhook_reconciled: true,
          },
        }
      );

      if (claimed) {
        await fulfil({
          ...order,
          payment_status: 'paid',
          razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id || null,
        });
      }
      return NextResponse.json({ ok: true, reconciled: true });
    }

    if (eventType === 'payment.failed') {
      const reason = paymentEntity?.error_description || paymentEntity?.error_reason || 'Payment declined';
      const updated = await orders.findOneAndUpdate(
        { id: order.id, payment_status: 'pending' },
        {
          $set: {
            payment_status: 'failed',
            payment_error: reason,
            razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id || null,
          },
        }
      );
      if (updated) {
        const failMail = paymentFailedMail(order, reason);
        await sendMail(order.email, failMail.subject, failMail.html, { text: failMail.text });
      }
      return NextResponse.json({ ok: true });
    }

    if (eventType === 'refund.created' || eventType === 'refund.processed') {
      const refundAmount = refundEntity?.amount ? Math.round(refundEntity.amount / 100) : order.total;
      const alreadySent = order.refund_email_sent === true;
      await orders.updateOne(
        { id: order.id },
        {
          $set: {
            payment_status: 'refunded',
            status: 'cancelled',
            refund_id: refundEntity?.id || null,
            refund_amount: refundAmount,
            refunded_at: now(),
          },
        }
      );
      if (!alreadySent) {
        const rm = refundMail(order, refundAmount);
        const mailRes = await sendMail(order.email, rm.subject, rm.html, { text: rm.text });
        await orders.updateOne(
          { id: order.id },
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

    return NextResponse.json({ ok: true, event: eventType });
  } catch (e) {
    console.error('Razorpay webhook error:', e);
    sendAdminAlert('Razorpay Webhook Error', e?.stack || e?.message || String(e)).catch(() => {});
    return NextResponse.json({ error: e.message || 'Webhook error' }, { status: 500 });
  }
}
