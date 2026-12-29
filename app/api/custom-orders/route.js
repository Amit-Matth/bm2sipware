import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { isAdmin } from '@/lib/admin';
import { getAuthUser } from '@/lib/auth';
import { sendMail, customPrintMail, proofsReadyMail, processingMail, changesRequestedMail, privateProductReadyMail, sendAdminAlert } from '@/lib/mail';
import { ObjectId } from 'mongodb';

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
    const body = await req.json();
    const { product_type, design_img_url, name, email, msg_note, quantity, quoted_price } = body;
    const c = await col('customOrders');
    const safeDesignUrl = String(design_img_url || '').trim();

    if (!safeDesignUrl || safeDesignUrl.startsWith('data:') || !/^https?:\/\//i.test(safeDesignUrl)) {
      return NextResponse.json(
        { error: 'Please upload your design to ImageKit before submitting.' },
        { status: 400 }
      );
    }

    const safeName = String(name || user?.name || '').trim();
    const safeEmail = String(user?.email || email || '').toLowerCase().trim();
    if (!safeName || !safeEmail) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    const doc = {
      user_id: user?._id || null,
      product_type: String(product_type || ''),
      design_img_url: safeDesignUrl,
      name: safeName,
      email: safeEmail,
      msg_note: String(msg_note || '').trim(),
      quantity: Math.max(1, Number(quantity || 1)),
      gift_packaging: false,
      gift_packing_charge: 0,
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

export async function PATCH(req) {
  try {
    const user = await getAuthUser(req);
    const admin = isAdmin();
    if (!user && !admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { orderId, status, user_feedback, proof_images, selected_preview, qikink_order_id, linked_product_id } = body;
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    }

    const c = await col('customOrders');
    let oId;
    try {
      oId = new ObjectId(orderId);
    } catch {
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    const order = await c.findOne({ _id: oId });
    if (!order) {
      return NextResponse.json({ error: 'Custom order not found' }, { status: 404 });
    }

    if (!admin && order.email !== user.email) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updateFields = {};
    if (status) updateFields.status = status;
    if (user_feedback !== undefined) updateFields.user_feedback = String(user_feedback);
    if (proof_images !== undefined) updateFields.proof_images = proof_images;
    if (selected_preview !== undefined) updateFields.selected_preview = selected_preview;
    if (linked_product_id !== undefined) updateFields.linked_product_id = String(linked_product_id);
    if (qikink_order_id !== undefined) {
      updateFields.qikink_order_id = String(qikink_order_id);
      updateFields.qikink_status = 'sent';
    }
    updateFields.updated_at = now();

    await c.updateOne({ _id: oId }, { $set: updateFields });

    if (admin && status === 'proof_sent') {
      const mail = proofsReadyMail(order);
      sendMail(order.email, mail.subject, mail.html, { text: mail.text }).catch(() => {});
    }

    if (admin && (status === 'ready_to_buy' || linked_product_id)) {
      const mail = privateProductReadyMail(order);
      sendMail(order.email, mail.subject, mail.html, { text: mail.text }).catch(() => {});
    }

    if (!admin && status === 'changes_requested') {
      const mail = changesRequestedMail({ ...order, user_feedback });
      sendMail(order.email, mail.subject, mail.html, { text: mail.text }).catch(() => {});
      sendAdminAlert(
        `Design Change Requested by Customer: ${order.product_type}`,
        `Customer: ${order.name} (${order.email})\nFeedback: ${user_feedback || '-'}\nPlease check admin panel to update proofs.`
      ).catch(() => {});
    }

    if (!admin && status === 'approved') {
      sendAdminAlert(
        `Design Approved by Customer: ${order.product_type}`,
        `Customer: ${order.name} (${order.email})\nSelected Preview: ${selected_preview || order.design_img_url}\nCustomer proceeded to checkout.`
      ).catch(() => {});
    }

    if (!admin && status === 'order_placed') {
      const ordersCol = await col('orders');
      const orderNum = 'BM2-' + Math.floor(100000 + Math.random() * 900000);
      const orderDoc = {
        id: orderNum,
        number: orderNum,
        email: order.email,
        customer: { name: order.name, email: order.email, phone: user.phone || '' },
        items: [{
          id: order._id.toString(),
          name: order.product_type,
          price: order.quoted_price / (order.quantity || 1),
          qty: order.quantity || 1,
          design_url: selected_preview || order.design_img_url,
          image: selected_preview || order.design_img_url,
          qikink_sku: 'UMCM-Wh-11oz'
        }],
        total: order.quoted_price,
        subtotal: order.quoted_price,
        shipping_fee: 0,
        handling_fee: 0,
        gift_fee: 0,
        gift_packaging: false,
        mode: 'online',
        status: 'placed',
        qikink_status: 'pending_manual_review',
        custom_order_id: order._id.toString(),
        created_at: now()
      };
      await ordersCol.insertOne(orderDoc);

      sendAdminAlert(
        `Custom Order Placed by Customer: ${order.product_type}`,
        `Customer: ${order.name} (${order.email})\nOrder: ${orderNum}\nSelected Preview: ${selected_preview || order.design_img_url}\nPlease review and click 'Send to Qikink' in admin panel.`
      ).catch(() => {});
    }

    if (admin && (status === 'processing' || qikink_order_id)) {
      try {
        const ordersCol = await col('orders');
        const updateOrderDoc = {};
        if (status) updateOrderDoc.status = status;
        if (qikink_order_id) {
          updateOrderDoc.qikink_order_id = String(qikink_order_id);
          updateOrderDoc.qikink_status = 'sent';
        }
        if (Object.keys(updateOrderDoc).length > 0) {
          await ordersCol.updateOne(
            { $or: [{ id: order.order_id }, { custom_order_id: orderId }, { _id: oId }] },
            { $set: updateOrderDoc }
          );
        }
      } catch (err) {
        console.error('Error updating linked order doc:', err);
      }
    }

    return NextResponse.json({ success: true, status: status || order.status });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    const c = await col('customOrders');
    let oid;
    try { oid = new ObjectId(id); } catch {}
    await c.deleteOne({ $or: [{ id }, ...(oid ? [{ _id: oid }] : [])] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
