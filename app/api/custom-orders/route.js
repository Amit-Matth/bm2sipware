import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';
import {ObjectId} from 'mongodb';

export async function GET() {
  try {
    const c = await col('customOrders');
    const docs = await c.find({}).sort({ created_at: -1 }).toArray();
    return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const userId = req.cookies.get('user')?.value;
    if (!userId) {
      return NextResponse.json({ error: 'Please login to submit a custom print request.' }, { status: 401 });
    }

    const users = await col('users');
    let user;
    try {
      user = await users.findOne({ _id: new ObjectId(userId) });
    } catch {
      user = null;
    }
    if (!user) {
      return NextResponse.json({ error: 'Please login to submit a custom print request.' }, { status: 401 });
    }

    const body = await req.json();
    const { product_type, design_img_url, name, email, msg_note, quantity, gift_packaging, quoted_price } = body;
    const c = await col('customOrders');
    const safeDesignUrl = String(design_img_url || '').trim();
    if (!safeDesignUrl) {
      return NextResponse.json({ error: 'Please upload your design.' }, { status: 400 });
    }

    const safeName = String(name || user.name || '').trim();
    const safeEmail = String(user.email || email || '').toLowerCase().trim();
    if (!safeName || !safeEmail) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    const doc = {
      user_id: user._id.toString(),
      product_type: String(product_type || ''),
      design_img_url: safeDesignUrl,
      name: safeName,
      email: safeEmail,
      msg_note: String(msg_note || '').trim(),
      quantity: Number(quantity || 1),
      gift_packaging: !!gift_packaging,
      quoted_price: Number(quoted_price || 0),
      created_at: now(),
    };
    const res = await c.insertOne(doc);
    return NextResponse.json({ _id: res.insertedId.toString(), ...doc }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
