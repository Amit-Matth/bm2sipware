import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifyUserToken } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const rawCookie = cookies().get('user')?.value;
    const userId = verifyUserToken(rawCookie);
    let email = '';
    if (userId) {
      try {
        const usersCol = await col('users');
        const u = await usersCol.findOne({ _id: new ObjectId(userId) }, { projection: { email: 1 } });
        if (u) email = u.email;
      } catch {}
    }
    const ordersCol = await col('orders');
    const customOrdersCol = await col('customOrders');
    const productsCol = await col('products');
    const globalCol = await col('globalConfigs');

    let latestOrderTime = '';
    let latestCustomTime = '';

    if (email) {
      const latestOrder = await ordersCol.findOne({ email }, { sort: { _id: -1 }, projection: { _id: 1 } });
      const latestCustom = await customOrdersCol.findOne({ email }, { sort: { _id: -1 }, projection: { _id: 1 } });
      if (latestOrder) latestOrderTime = String(latestOrder._id);
      if (latestCustom) latestCustomTime = String(latestCustom._id);
    }

    const productCount = await productsCol.countDocuments({});
    const latestProduct = await productsCol.findOne({}, { sort: { _id: -1 }, projection: { _id: 1 } });
    const productSig = latestProduct ? String(latestProduct._id) : '';

    const gc = await globalCol.findOne({}) || {};
    const configSig = `${gc.sale_discount || 0}_${gc.gen_discount || 0}_${gc.bulk_discount || 0}_${gc.sale_title || ''}`;

    const signature = `${latestOrderTime}_${latestCustomTime}_${productCount}_${productSig}_${configSig}`;
    return NextResponse.json({ signature });
  } catch (err) {
    return NextResponse.json({ signature: 'error' });
  }
}
