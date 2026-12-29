import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { col, one, now } from '@/lib/db';
import { fulfil } from '@/lib/fulfil';
import { sendMail, paymentFailedMail, sendAdminAlert } from '@/lib/mail';

export async function POST(req) {
  try {
    const { id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (!id || !razorpay_order_id) {
      return NextResponse.json({ error: 'Missing order or Razorpay details' }, { status: 400 });
    }

    const orders = await col('orders');
    const o = await one('orders', { id, razorpay_order_id });
    if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    if (o.payment_status === 'paid') {
      return NextResponse.json({ ok: true });
    }

    const allowMock = process.env.NODE_ENV === 'test';
    const isMockOrder = allowMock && razorpay_order_id.startsWith('order_mock_');

    if (!isMockOrder) {
      console.log('DEBUG VERIFY:', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        secretConfigured: !!process.env.RAZORPAY_KEY_SECRET,
        secretLength: process.env.RAZORPAY_KEY_SECRET?.length || 0,
        receivedSigLength: razorpay_signature?.length || 0,
      });

      const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature));
      const expBuf = Buffer.from(expected);
      const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

      if (!valid) {
        await orders.updateOne(
          { id, payment_status: 'pending' },
          { $set: { payment_status: 'failed', payment_error: 'Signature verification failed' } }
        );
        const failMail = paymentFailedMail(o, 'Payment signature verification failed');
        await sendMail(o.email, failMail.subject, failMail.html, { text: failMail.text });
        sendAdminAlert(
          `Razorpay Signature Verification Failed (${o.number})`,
          `Order ${o.number} (${o.email}) failed signature verification.\nRazorpay Order: ${razorpay_order_id}\nRazorpay Payment: ${razorpay_payment_id}`
        ).catch(() => {});
        return NextResponse.json({ error: 'bad signature' }, { status: 400 });
      }
    }

    await orders.updateOne(
      { id },
      {
        $set: {
          payment_status: 'paid',
          razorpay_payment_id: razorpay_payment_id || 'mock_payment',
          paid_at: now(),
        },
      }
    );

    const updated = {
      ...o,
      payment_status: 'paid',
      razorpay_payment_id: razorpay_payment_id || 'mock_payment',
    };

    sendAdminAlert(
      `Payment Verified & Order Confirmed (#${o.number})`,
      `Payment of ₹${o.total} for Order #${o.number} was verified successfully via Razorpay.\nCustomer: ${o.name} (${o.email}, ${o.phone})\nRazorpay Payment ID: ${razorpay_payment_id || 'N/A'}`
    ).catch(() => {});

    await fulfil(updated);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Order verify error:', e);
    sendAdminAlert('Order Verify Endpoint Error', e?.stack || e?.message || String(e)).catch(() => {});
    return NextResponse.json({ error: e.message || 'Verification error' }, { status: 500 });
  }
}
