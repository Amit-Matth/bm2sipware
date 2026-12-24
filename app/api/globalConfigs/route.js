import { col } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const c = await col('globalConfigs');
  const doc = await c.findOne({}, { projection: { sale_title: 1, shareTag: 1, gen_discount: 1, sale_discount: 1, bulk_discount: 1, review_cashback: 1, cstm_print_fee: 1, gift_packing_charge: 1, email_provider: 1, sale_end_time: 1 } });
  const raw = doc || { sale_title: '', shareTag: '', gen_discount: 0, sale_discount: 0, bulk_discount: 0, review_cashback: 50, cstm_print_fee: 0, gift_packing_charge: 0, email_provider: 'resend', sale_end_time: '' };

  if (raw.sale_end_time && Date.now() > new Date(raw.sale_end_time).getTime()) {
    raw.sale_discount = 0;
  }
  return NextResponse.json(raw);
}
