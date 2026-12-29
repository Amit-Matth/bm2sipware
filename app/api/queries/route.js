import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { isAdmin } from '@/lib/admin';
import { getAuthUser } from '@/lib/auth';
import { sendAdminAlert } from '@/lib/mail';

export const dynamic = 'force-dynamic';

const QUERY_TYPES = ['any_feedback', 'order_issues', 'other_enquiries'];

/** GET /api/queries - list customer queries (admin gets all; logged-in user gets own). */
export async function GET(req) {
  try {
    const c = await col('queries');
    if (isAdmin()) {
      const queries = await c.find({}).sort({ created_at: -1 }).toArray();
      return NextResponse.json(queries.map(q => ({ ...q, _id: q._id.toString() })));
    }
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const queries = await c.find({ email: user.email }).sort({ created_at: -1 }).toArray();
    return NextResponse.json(queries.map(q => ({ ...q, _id: q._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

/** POST /api/queries - submit a new customer query. */
export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const { type, name, email, message, order_id } = body;
    const safeType = QUERY_TYPES.includes(type) ? type : 'any_feedback';
    const safeName = String(name || user?.name || '').trim();
    const safeEmail = String(user?.email || email || '').toLowerCase().trim();
    if (!safeName || !safeEmail || !message) {
      return NextResponse.json({ error: 'name, email and message are required' }, { status: 400 });
    }
    const c = await col('queries');
    const query = {
      user_id: user?._id || null,
      type: safeType,
      name: safeName,
      email: safeEmail,
      message: String(message).trim(),
      order_id: order_id ? String(order_id).trim() : '',
      created_at: now(),
    };
    const res = await c.insertOne(query);

    sendAdminAlert(
      `New Customer Query (${type})`,
      `From: ${safeName} (${safeEmail})\nOrder ID: ${query.order_id || '-'}\nMessage:\n${query.message}`
    ).catch(() => {});

    return NextResponse.json({
      _id: res.insertedId.toString(),
      ...query,
    }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    const c = await col('queries');
    let oid;
    try { oid = new ObjectId(id); } catch {}
    await c.deleteOne({ $or: [{ id }, ...(oid ? [{ _id: oid }] : [])] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
