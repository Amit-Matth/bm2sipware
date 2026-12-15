import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { isAdmin } from '@/lib/admin';
import { getAuthUser } from '@/lib/auth';
import { sendMail, customPrintMail, sendAdminAlert } from '@/lib/mail';

export async function GET(req) {
  try {
    const c = await col('customOrders');
    if (isAdmin()) {
      const docs = await c.find({}).sort({ created_at: -1 }).toArray();
      return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
    }
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const docs = await c.find({ email: user.email }).sort({ created_at: -1 }).toArray();
    return NextResponse.json(docs.map(d => ({ ...d, _id: d._id.toString() })));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Please login to submit a custom print request.' }, { status: 401 });
    }

    const body = await req.json();
    const { product_type, design_img_url, name, email, msg_note, quantity, gift_packaging, gift_packing_charge, quoted_price } = body;
    const c = await col('customOrders');
    const safeDesignUrl = String(design_img_url || '').trim();

    if (!safeDesignUrl || safeDesignUrl.startsWith('data:') || !/^https?:\/\//i.test(safeDesignUrl)) {
      return NextResponse.json(
        { error: 'Please upload your design to ImageKit before submitting.' },
        { status: 400 }
      );
    }

    const safeName = String(name || user.name || '').trim();
    const safeEmail = String(user.email || email || '').toLowerCase().trim();
    if (!safeName || !safeEmail) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    const doc = {
      user_id: user._id,
      product_type: String(product_type || ''),
      design_img_url: safeDesignUrl,
      name: safeName,
      email: safeEmail,
      msg_note: String(msg_note || '').trim(),
      quantity: Math.max(1, Number(quantity || 1)),
      gift_packaging: !!gift_packaging,
      gift_packing_charge: Number(gift_packing_charge || 47),
      quoted_price: Number(quoted_price || 0),
      status: 'pending_review',
      created_at: now(),
    };

    const res = await c.insertOne(doc);
    const idStr = res.insertedId.toString();

    const mail = customPrintMail(doc);
    const mailRes = await sendMail(safeEmail, mail.subject, mail.html, { text: mail.text });

    await c.updateOne(
      { _id: res.insertedId },
      {
        $set: {
          email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
          email_provider: mailRes.provider || 'none',
          email_error: mailRes.ok ? null : mailRes.error || null,
        },
      }
    );

    sendAdminAlert(
      `New Custom Print Request: ${doc.product_type}`,
      `Customer: ${doc.name} (${doc.email})\nProduct: ${doc.product_type}\nQty: ${doc.quantity}\nQuoted: ₹${doc.quoted_price}\nDesign: ${doc.design_img_url}\nNote: ${doc.msg_note || '-'}`
    ).catch(() => {});

    return NextResponse.json({ _id: idStr, ...doc, email_status: mailRes.ok ? 'sent' : 'failed' }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
