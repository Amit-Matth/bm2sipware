import { NextResponse } from 'next/server';
import { makeToken } from '@/lib/admin';
import { col } from '@/lib/db';

export async function POST(req) {
  const { password } = await req.json();
  const c = await col('globalConfigs');
  const config = await c.findOne({}, { projection: { _id: 0, admin_pwd: 1 } });
  if (!config?.admin_pwd || password !== config.admin_pwd) {
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
  }
  const r = NextResponse.json({ ok: true });
  r.cookies.set('admin', makeToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 604800
  });
  return r;
}
