import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { isAdmin } from '@/lib/admin';
import { getAuthUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    if (!isAdmin()) {
      const user = await getAuthUser(req);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const c = await col('RatingReviews');
      const docs = await c.find({ email: user.email }).sort({ created_at: -1 }).toArray();
      return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
    }
    const c = await col('RatingReviews');
    const docs = await c.find({}).sort({ created_at: -1 }).toArray();
    return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    const body = await req.json();
    const { name, email, order_id, message, photos, product_slug, rating } = body;
    const safeName = String(name || user?.name || '').trim();
    const safeEmail = String(user?.email || email || '').toLowerCase().trim();
    if (!safeName || !safeEmail || !message) {
      return NextResponse.json({ error: 'Name, email, and review message are required.' }, { status: 400 });
    }
    const c = await col('RatingReviews');
    const review = {
      user_id: user?._id || null,
      product_slug: product_slug || '',
      name: safeName,
      email: safeEmail,
      order_id: order_id ? String(order_id).trim() : '',
      rating: Math.min(5, Math.max(1, Number(rating || 5))),
      message: String(message).trim(),
      photos: Array.isArray(photos) ? photos : [],
      approved: true,
      created_at: now(),
    };
    const res = await c.insertOne(review);
    return NextResponse.json({ _id: res.insertedId.toString(), ...review }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function PATCH(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id, approved } = await req.json();
    if (!id) {
      return NextResponse.json({ error: 'Review id is required' }, { status: 400 });
    }
    const c = await col('RatingReviews');
    await c.updateOne({ _id: new ObjectId(id) }, { $set: { approved: Boolean(approved) } });
    return NextResponse.json({ ok: true, approved });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    const c = await col('RatingReviews');
    let oid;
    try { oid = new ObjectId(id); } catch {}
    await c.deleteOne({ $or: [{ id }, ...(oid ? [{ _id: oid }] : [])] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
