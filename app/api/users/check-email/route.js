import { NextResponse } from 'next/server';
import { col } from '@/lib/db';

export async function POST(req) {
  try {
    let body;
    try { body = await req.json(); } catch {
      return NextResponse.json({ exists: false });
    }
    const { email } = body || {};
    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return NextResponse.json({ exists: false });
    }

    const cleanEmail = String(email).toLowerCase().trim();

    // Check users collection for registered user account
    const usersCol = await col('users');
    const existingUser = await usersCol.findOne(
      { email: cleanEmail },
      { projection: { _id: 1 } }
    );
    if (existingUser) {
      return NextResponse.json({ exists: true });
    }

    // Check orders collection for previous orders placed with this email
    const ordersCol = await col('orders');
    const existingOrder = await ordersCol.findOne(
      { email: cleanEmail },
      { projection: { _id: 1 } }
    );
    if (existingOrder) {
      return NextResponse.json({ exists: true });
    }

    // Check custom orders collection
    const customOrdersCol = await col('customOrders');
    const existingCustomOrder = await customOrdersCol.findOne(
      { email: cleanEmail },
      { projection: { _id: 1 } }
    );
    if (existingCustomOrder) {
      return NextResponse.json({ exists: true });
    }

    return NextResponse.json({ exists: false });
  } catch (e) {
    console.error('[check-email]', e);
    return NextResponse.json({ exists: false });
  }
}
