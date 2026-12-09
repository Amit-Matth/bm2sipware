import {NextResponse} from 'next/server';
import {col} from '@/lib/db';
import {ObjectId} from 'mongodb';

export async function GET(req) {
  try {
    const id = req.cookies.get('user')?.value;
    if (!id) return NextResponse.json({ user: null });
    const c = await col('users');
    const u = await c.findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
    if (!u) return NextResponse.json({ user: null });
    return NextResponse.json({ user: { ...u, _id: u._id.toString() } });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
