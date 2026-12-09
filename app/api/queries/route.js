import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';

export const dynamic = 'force-dynamic';

const QUERY_TYPES = ['any_feedback', 'order_issues', 'other_enquiries'];

/** GET /api/queries - list all customer queries (admin only). */
export async function GET() {
  try {
    const c = await col('queries');
    const queries = await c.find({}).sort({ created_at: -1 }).toArray();
    return NextResponse.json(queries.map(q => ({ ...q, _id: q._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

/** POST /api/queries - submit a new customer query. */
export async function POST(req) {
  try {
    const body = await req.json();
    const { type, name, email, message, order_id } = body;
    if (!type || !QUERY_TYPES.includes(type)) {
      return NextResponse.json({ error: `type must be one of: ${QUERY_TYPES.join(', ')}` }, { status: 400 });
    }
    if (!name || !email || !message) {
      return NextResponse.json({ error: 'name, email and message are required' }, { status: 400 });
    }
    const c = await col('queries');
    const query = {
      type,
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      message: String(message).trim(),
      order_id: order_id ? String(order_id).trim() : '',
      created_at: now(),
    };
    const res = await c.insertOne(query);
    return NextResponse.json({
      _id: res.insertedId.toString(),
      ...query,
    }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
