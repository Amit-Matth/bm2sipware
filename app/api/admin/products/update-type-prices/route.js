import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { col } from '@/lib/db';

const deny = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function POST(req) {
  if (!isAdmin()) return deny();

  try {
    const { product_type, new_original_price } = await req.json();
    if (!product_type || new_original_price === undefined) {
      return NextResponse.json({ error: 'Product type and new original price are required' }, { status: 400 });
    }

    const priceNum = Number(new_original_price);
    if (isNaN(priceNum) || priceNum < 0) {
      return NextResponse.json({ error: 'Invalid price value' }, { status: 400 });
    }

    const gc = await (await col('globalConfigs')).findOne({}, { projection: { gen_discount: 1, sale_discount: 1 } });
    const discountSum = (Number(gc?.gen_discount) || 0) + (Number(gc?.sale_discount) || 0);
    const newPrintedPrice = priceNum + discountSum;

    const productsCol = await col('products');
    const result = await productsCol.updateMany(
      { product_type: product_type },
      {
        $set: {
          original_price: priceNum,
          printed_price: newPrintedPrice,
          discount_price: discountSum,
          updated_at: new Date()
        }
      }
    );

    return NextResponse.json({
      success: true,
      modifiedCount: result.modifiedCount,
      product_type,
      new_original_price: priceNum,
      new_printed_price: newPrintedPrice
    });
  } catch (err) {
    console.error('Update type prices error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
