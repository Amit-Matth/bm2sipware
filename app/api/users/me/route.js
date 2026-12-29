import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const u = await getAuthUser(req);
    if (!u) return NextResponse.json({ user: null });

    const usersCol = await col('users');
    const fullUser = await usersCol.findOne({ _id: new ObjectId(u._id) });
    const hasPassword = Boolean(fullUser?.password);

    const ownerFilter = { $or: [{ email: u.email }, { user_id: u._id }] };

    const ordersCol = await col('orders');
    const userOrders = await ordersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const queriesCol = await col('queries');
    const userQueries = await queriesCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const customOrdersCol = await col('customOrders');
    const userCustomOrders = await customOrdersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const globalCol = await col('globalConfigs');
    const gc = await globalCol.findOne({});
    const genDisc = Number(gc?.gen_discount ?? 0);
    const saleDisc = Number(gc?.sale_discount ?? 0);
    const discountSum = genDisc + saleDisc;

    const productsCol = await col('products');
    const userCustomProducts = u.email ? await productsCol.find({
      $or: [
        { assigned_user_email: u.email },
        { assigned_user_email: String(u.email).toLowerCase() }
      ]
    }).sort({ created_at: -1 }).toArray() : [];

    const formatCustomProduct = (p) => {
      const orig = Number(p.original_price ?? p.price ?? 299);
      return {
        ...p,
        _id: p._id?.toString(),
        original_price: orig,
        printed_price: orig + discountSum,
        discount_price: discountSum
      };
    };

    return NextResponse.json({
      user: {
        ...u,
        has_password: hasPassword,
        phone: u.phone || '',
        addresses: u.addresses || [],
        cart: u.cart || [],
        cart_selected: u.cart_selected || [],
        orders: userOrders.map(o => ({ ...o, _id: o._id?.toString() })),
        queries: userQueries.map(q => ({ ...q, _id: q._id.toString() })),
        customOrders: userCustomOrders.map(co => ({ ...co, _id: co._id.toString() })),
        customProducts: userCustomProducts.map(formatCustomProduct)
      }
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const u = await getAuthUser(req);
    if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const { name, phone, addresses, cart, cart_selected } = body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = String(name).trim();
    if (phone !== undefined) updateFields.phone = String(phone).trim();
    if (addresses !== undefined) updateFields.addresses = addresses;
    if (cart !== undefined) updateFields.cart = cart;
    if (cart_selected !== undefined) updateFields.cart_selected = cart_selected;

    const c = await col('users');
    const oid = new ObjectId(u._id);
    if (Object.keys(updateFields).length > 0) {
      await c.updateOne({ _id: oid }, { $set: updateFields });
    }

    const updatedUser = await c.findOne({ _id: oid }, { projection: { password: 0 } });
    const ownerFilter = { $or: [{ email: updatedUser.email }, { user_id: u._id }] };

    const ordersCol = await col('orders');
    const userOrders = await ordersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const queriesCol = await col('queries');
    const userQueries = await queriesCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const customOrdersCol = await col('customOrders');
    const userCustomOrders = await customOrdersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const globalCol = await col('globalConfigs');
    const gc = await globalCol.findOne({});
    const genDisc = Number(gc?.gen_discount ?? 0);
    const saleDisc = Number(gc?.sale_discount ?? 0);
    const discountSum = genDisc + saleDisc;

    const productsCol = await col('products');
    const userCustomProducts = updatedUser.email ? await productsCol.find({
      $or: [
        { assigned_user_email: updatedUser.email },
        { assigned_user_email: String(updatedUser.email).toLowerCase() }
      ]
    }).sort({ created_at: -1 }).toArray() : [];

    const formatCustomProduct = (p) => {
      const orig = Number(p.original_price ?? p.price ?? 299);
      return {
        ...p,
        _id: p._id?.toString(),
        original_price: orig,
        printed_price: orig + discountSum,
        discount_price: discountSum
      };
    };

    return NextResponse.json({
      user: {
        ...updatedUser,
        _id: updatedUser._id.toString(),
        phone: updatedUser.phone || '',
        addresses: updatedUser.addresses || [],
        orders: userOrders.map(o => ({ ...o, _id: o._id?.toString() })),
        queries: userQueries.map(q => ({ ...q, _id: q._id.toString() })),
        customOrders: userCustomOrders.map(co => ({ ...co, _id: co._id.toString() })),
        customProducts: userCustomProducts.map(formatCustomProduct)
      }
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
