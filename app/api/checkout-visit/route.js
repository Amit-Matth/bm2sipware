import { NextResponse } from 'next/server';
import { col } from '@/lib/db';

export async function POST() {
  try {
    const c = await col('globalConfigs');
    const existing = await c.findOne({});
    if (existing) {
      await c.updateOne({ _id: existing._id }, { $inc: { checkout_visits: 1 } });
    } else {
      await c.insertOne({
        gen_discount: 0,
        sale_discount: 0,
        sale_title: '',
        bulk_discount: 0,
        cstm_print_fee: 0,
        gift_packing_charge: 0,
        active_count: 0,
        checkout_visits: 1,
        email_provider: 'resend'
      });
    }

    const updated = await c.findOne({});
    return NextResponse.json({ ok: true, checkout_visits: updated?.checkout_visits || 1 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
