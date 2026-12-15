import { NextResponse } from 'next/server';
import { col, one } from '@/lib/db';
import Razorpay from 'razorpay';
import { getAuthUser, verifyOrderToken } from '@/lib/auth';

const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function POST(req) {
  try {
    const { orderId, token } = await req.json();
    if (!orderId) return bad('Missing order ID');

    const o = await one('orders', { id: orderId });
    if (!o) return bad('Order not found', 404);

    if (o.payment_mode !== 'online') return bad('Only online orders can be paid');
    if (o.payment_status === 'paid') return bad('Order is already paid');

    const hasValidToken = !!token && (verifyOrderToken(token, o.id) || (o.access_token && token === o.access_token));
    const authUser = await getAuthUser(req);
    const isOwner = !!authUser && (authUser.email === o.email || (o.user_id && authUser._id === String(o.user_id)));

    if (!hasValidToken && !isOwner) {
      return bad('Unauthorized', 401);
    }

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return bad('Razorpay credentials are not configured', 500);
    }

    const rz = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const roAmount = Number(o.total || 0) * 100;
    const ro = await rz.orders.create({
      amount: roAmount,
      currency: 'INR',
      receipt: o.number,
      notes: { order_id: o.id, order_number: o.number, email: o.email },
    });

    const orders = await col('orders');
    await orders.updateOne(
      { id: o.id },
      { $set: { razorpay_order_id: ro.id, payment_status: 'pending' } }
    );

    return NextResponse.json({
      id: o.id,
      number: o.number,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: roAmount,
      razorpay_order_id: ro.id,
      customer: { name: o.name, email: o.email, phone: o.phone }
    });
  } catch (e) {
    console.error('Retry payment error:', e);
    return bad(e.message || 'Server error', 500);
  }
}
