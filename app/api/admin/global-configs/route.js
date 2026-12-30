import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { isAdmin } from '@/lib/admin';

export async function GET() {
  if (!isAdmin()) return NextResponse.json({}, { status: 401 });
  const c = await col('globalConfigs');
  const doc = await c.findOne({}, { projection: { _id: 0, admin_pwd: 0 } });
  return NextResponse.json(doc || {
    gen_discount: 0,
    sale_discount: 0,
    sale_title: '',
    bulk_discount: 0,
    prepaid_discount: 20,
    cstm_print_fee: 0,
    active_count: 0,
    checkout_visits: 0,
    email_provider: 'resend',
    sale_end_time: '',
    enable_delivery_fee: false,
    delivery_fee_amount: 30,
    enable_handling_fee: false,
    handling_fee_amount: 20
  });
}

export async function POST(req) {
  if (!isAdmin()) return NextResponse.json({}, { status: 401 });
  const b = await req.json();
  const doc = {
    gen_discount: Number(b.gen_discount) || 0,
    sale_discount: Number(b.sale_discount) || 0,
    sale_title: String(b.sale_title || ''),
    bulk_discount: Number(b.bulk_discount) || 0,
    prepaid_discount: b.prepaid_discount !== undefined && b.prepaid_discount !== '' ? Number(b.prepaid_discount) : 20,
    review_cashback: Number(b.review_cashback) || 50,
    cstm_print_fee: Number(b.cstm_print_fee) || 0,
    active_count: Number(b.active_count) || 0,
    checkout_visits: Number(b.checkout_visits) || 0,
    email_provider: String(b.email_provider || 'resend').toLowerCase(),
    sale_end_time: String(b.sale_end_time || ''),
    enable_delivery_fee: Boolean(b.enable_delivery_fee),
    delivery_fee_amount: Number(b.delivery_fee_amount) || 30,
    enable_handling_fee: Boolean(b.enable_handling_fee),
    handling_fee_amount: Number(b.handling_fee_amount) || 20
  };
  const c = await col('globalConfigs');
  const existing = await c.findOne({});
  if (existing) {
    await c.updateOne({ _id: existing._id }, { $set: doc });
  } else {
    await c.insertOne(doc);
  }

  // Automatically recalculate printed prices for all products when global discount changes
  try {
    const discountSum = doc.gen_discount + doc.sale_discount;
    const productsCol = await col('products');
    await productsCol.updateMany(
      {},
      [
        {
          $set: {
            discount_price: discountSum,
            printed_price: { $add: [{ $ifNull: ["$original_price", 299] }, discountSum] }
          }
        }
      ]
    );
  } catch (err) {
    console.error('Error auto-updating product prices on discount change:', err);
  }

  return NextResponse.json({ ok: true, config: doc });
}
