import { col } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const c = await col('globalConfigs');
  const doc = await c.findOne({}, { projection: { sale_title: 1, shareTag: 1, gen_discount: 1, sale_discount: 1, bulk_discount: 1, prepaid_discount: 1, review_cashback: 1, cstm_print_fee: 1, email_provider: 1, sale_end_time: 1, enable_delivery_fee: 1, delivery_fee_amount: 1, enable_handling_fee: 1, handling_fee_amount: 1 } });

  const gen_discount = doc?.gen_discount !== undefined && doc.gen_discount !== null ? Number(doc.gen_discount) : 0;
  const sale_discount = doc?.sale_discount !== undefined && doc.sale_discount !== null ? Number(doc.sale_discount) : 0;
  const bulk_discount = doc?.bulk_discount !== undefined && doc.bulk_discount !== null ? Number(doc.bulk_discount) : 10;
  const prepaid_discount = doc?.prepaid_discount !== undefined && doc.prepaid_discount !== null ? Number(doc.prepaid_discount) : 20;
  const review_cashback = doc?.review_cashback !== undefined && doc.review_cashback !== null ? Number(doc.review_cashback) : 50;

  const raw = {
    sale_title: doc?.sale_title || 'Christmas Special',
    shareTag: doc?.shareTag || '',
    gen_discount,
    sale_discount,
    bulk_discount,
    prepaid_discount,
    review_cashback,
    cstm_print_fee: Number(doc?.cstm_print_fee || 0),
    email_provider: doc?.email_provider || 'resend',
    sale_end_time: doc?.sale_end_time || '',
    enable_delivery_fee: Boolean(doc?.enable_delivery_fee),
    delivery_fee_amount: Number(doc?.delivery_fee_amount ?? 30),
    enable_handling_fee: Boolean(doc?.enable_handling_fee),
    handling_fee_amount: Number(doc?.handling_fee_amount ?? 20)
  };

  return NextResponse.json(raw);
}
