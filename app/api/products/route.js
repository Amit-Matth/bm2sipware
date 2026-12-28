import {col} from '@/lib/db';
import {NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const productsCol = await col('products');
    const globalCol = await col('globalConfigs');

    const [products, gc] = await Promise.all([
      productsCol.find({
        active: { $ne: false },
        show_in_shop: { $ne: false },
        $or: [
          { assigned_user_email: { $exists: false } },
          { assigned_user_email: '' },
          { assigned_user_email: null }
        ]
      }).toArray(),
      globalCol.findOne({})
    ]);

    const genDisc = Number(gc?.gen_discount ?? 30);
    const saleDisc = Number(gc?.sale_discount ?? 70);
    const discountSum = genDisc + saleDisc;

    const formatted = products.map(p => {
      const orig = Number(p.original_price ?? p.price ?? 499);
      const printed = orig + discountSum;
      return {
        ...p,
        _id: p._id?.toString(),
        original_price: orig,
        printed_price: printed,
        discount_price: discountSum
      };
    });

    return NextResponse.json(formatted);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
