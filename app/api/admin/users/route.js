import { NextResponse } from 'next/server';
import { col } from '@/lib/db';
import { isAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const usersCol = await col('users');
    const ordersCol = await col('orders');

    // Fetch all registered users excluding password hash
    const usersList = await usersCol
      .find({}, { projection: { password: 0 } })
      .sort({ created_at: -1 })
      .toArray();

    // Fetch orders count per email for user stats
    const allOrders = await ordersCol
      .find({}, { projection: { email: 1, total: 1 } })
      .toArray();

    const orderStatsByEmail = {};
    for (const o of allOrders) {
      if (o.email) {
        const e = String(o.email).toLowerCase().trim();
        if (!orderStatsByEmail[e]) {
          orderStatsByEmail[e] = { count: 0, totalSpend: 0 };
        }
        orderStatsByEmail[e].count += 1;
        orderStatsByEmail[e].totalSpend += Number(o.total || 0);
      }
    }

    const formattedUsers = usersList.map((u) => {
      const emailKey = String(u.email || '').toLowerCase().trim();
      const stats = orderStatsByEmail[emailKey] || { count: 0, totalSpend: 0 };
      return {
        _id: u._id.toString(),
        id: u._id.toString(),
        name: u.name || 'Anonymous User',
        email: u.email || '',
        email_verified: Boolean(u.email_verified),
        terms_accepted: Boolean(u.terms_accepted),
        created_at: u.created_at || null,
        order_count: stats.count,
        total_spend: stats.totalSpend,
        cart: u.cart || [],
      };
    });

    return NextResponse.json(formattedUsers);
  } catch (e) {
    console.error('Admin users API error:', e);
    return NextResponse.json({ error: e.message || 'Failed to fetch users' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    const usersCol = await col('users');
    let oid;
    try { oid = new ObjectId(id); } catch {}
    await usersCol.deleteOne({ $or: [{ id }, ...(oid ? [{ _id: oid }] : [])] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Failed to delete user' }, { status: 500 });
  }
}
