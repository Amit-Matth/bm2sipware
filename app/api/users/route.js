import {NextResponse} from 'next/server';
import {col, now} from '@/lib/db';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const SALT_LEN = 16;
const KEY_LEN = 64;

/** Hash a plaintext password using Node's built-in crypto (no extra deps). */
const hashPassword = (password) => {
  const salt = crypto.randomBytes(SALT_LEN).toString('hex');
  const key = crypto.scryptSync(password, salt, KEY_LEN);
  return salt + ':' + key.toString('hex');
};

/** GET /api/users - list users (admin only). Passwords are excluded. */
export async function GET() {
  try {
    const c = await col('users');
    const users = await c.find({}, { projection: { password: 0 } }).sort({ created_at: -1 }).toArray();
    return NextResponse.json(users.map(u => ({ ...u, _id: u._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

/** POST /api/users - register a new user. */
export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, password } = body;
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'name, email and password are required' }, { status: 400 });
    }
    const c = await col('users');
    const existing = await c.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }
    const user = {
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password: hashPassword(String(password)),
      orders: [],
      created_at: now(),
    };
    const res = await c.insertOne(user);
    return NextResponse.json({
      _id: res.insertedId.toString(),
      name: user.name,
      email: user.email,
      orders: user.orders,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
