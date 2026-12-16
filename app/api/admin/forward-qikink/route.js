import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { isAdmin } from '@/lib/admin';
import { fulfil } from '@/lib/fulfil';
import { ObjectId } from 'mongodb';

export async function POST(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    }

    const ordersCol = await col('orders');
    let oId;
    try {
      oId = new ObjectId(orderId);
    } catch {}

    const order = await ordersCol.findOne({
      $or: [
        { id: orderId },
        { custom_order_id: orderId },
        ...(oId ? [{ _id: oId }] : [])
      ]
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found in fulfillment database' }, { status: 404 });
    }

    await fulfil(order);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
