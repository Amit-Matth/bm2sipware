import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const u = await getAuthUser(req);
    if (!u) return NextResponse.json({ user: null });

    const ownerFilter = { $or: [{ email: u.email }, { user_id: u._id }] };

    const ordersCol = await col('orders');
    const userOrders = await ordersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const queriesCol = await col('queries');
    const userQueries = await queriesCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    const customOrdersCol = await col('customOrders');
    const userCustomOrders = await customOrdersCol.find(ownerFilter).sort({ created_at: -1 }).toArray();

    return NextResponse.json({
      user: {
        ...u,
        phone: u.phone || '',
        addresses: u.addresses || [],
        cart: u.cart || [],
        cart_selected: u.cart_selected || [],
        orders: userOrders.map(o => ({ ...o, _id: o._id?.toString() })),
        queries: userQueries.map(q => ({ ...q, _id: q._id.toString() })),
        customOrders: userCustomOrders.map(co => ({ ...co, _id: co._id.toString() }))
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

    return NextResponse.json({
      user: {
        ...updatedUser,
        _id: updatedUser._id.toString(),
        phone: updatedUser.phone || '',
        addresses: updatedUser.addresses || [],
        orders: userOrders.map(o => ({ ...o, _id: o._id?.toString() })),
        queries: userQueries.map(q => ({ ...q, _id: q._id.toString() })),
        customOrders: userCustomOrders.map(co => ({ ...co, _id: co._id.toString() }))
      }
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
