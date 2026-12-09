import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const c = await col('RatingReviews');
    const docs = await c.find({}).sort({ created_at: -1 }).toArray();
    return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, order_id, message, photos, product_slug } = body;
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'name, email and message are required' }, { status: 400 });
    }
    const c = await col('RatingReviews');
    const review = {
      product_slug: product_slug || '',
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      order_id: order_id ? String(order_id).trim() : '',
      message: String(message).trim(),
      photos: Array.isArray(photos) ? photos : [],
      created_at: now(),
    };
    const res = await c.insertOne(review);
    return NextResponse.json({ _id: res.insertedId.toString(), ...review }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
