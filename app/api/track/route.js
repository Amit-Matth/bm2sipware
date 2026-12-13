import { one } from '@/lib/db';
import { NextResponse } from 'next/server';
import { makeOrderToken } from '@/lib/auth';

export async function POST(req) {
  const { number, email } = await req.json();
  const o = await one('orders', {
    number: String(number || '').trim().toUpperCase(),
    email: String(email || '').trim().toLowerCase(),
  });
  if (!o) {
    return NextResponse.json({ error: 'No order matches those details.' }, { status: 404 });
  }
  return NextResponse.json({ id: o.id, token: o.access_token || makeOrderToken(o.id) });
}
