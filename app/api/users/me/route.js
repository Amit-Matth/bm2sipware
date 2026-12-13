import {NextResponse} from 'next/server';
import {col} from '@/lib/db';
import {ObjectId} from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const id = req.cookies.get('user')?.value;
    if (!id) return NextResponse.json({ user: null });
    const c = await col('users');
    const u = await c.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
    if (!u) return NextResponse.json({ user: null });

    const ordersCol = await col('orders');
    const userOrders = await ordersCol.find({ email: u.email }).sort({ created_at: -1 }).toArray();

    const queriesCol = await col('queries');
    const userQueries = await queriesCol.find({ email: u.email }).sort({ created_at: -1 }).toArray();

    const customOrdersCol = await col('customOrders');
    const userCustomOrders = await customOrdersCol.find({ email: u.email }).sort({ created_at: -1 }).toArray();

    return NextResponse.json({
      user: {
        ...u,
        _id: u._id.toString(),
        phone: u.phone || '',
        addresses: u.addresses || [],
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
    const id = req.cookies.get('user')?.value;
    if (!id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const { name, phone, addresses } = body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = String(name).trim();
    if (phone !== undefined) updateFields.phone = String(phone).trim();
    if (addresses !== undefined) updateFields.addresses = addresses;

    const c = await col('users');
    await c.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });

    const updatedUser = await c.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
    const ordersCol = await col('orders');
    const userOrders = await ordersCol.find({ email: updatedUser.email }).sort({ created_at: -1 }).toArray();

    const queriesCol = await col('queries');
    const userQueries = await queriesCol.find({ email: updatedUser.email }).sort({ created_at: -1 }).toArray();

    const customOrdersCol = await col('customOrders');
    const userCustomOrders = await customOrdersCol.find({ email: updatedUser.email }).sort({ created_at: -1 }).toArray();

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
