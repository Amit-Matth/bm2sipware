import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';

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
    const body = await req.json();
    const { product_type, design_img_url, name, email, msg_note, quantity, gift_packaging, quoted_price } = body;
    const c = await col('customOrders');
    const doc = {
      product_type: String(product_type || ''),
      design_img_url: String(design_img_url || ''),
      name: String(name || '').trim(),
      email: String(email || '').toLowerCase().trim(),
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
