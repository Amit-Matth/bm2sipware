import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { sendMail, adminReplyMail } from '@/lib/mail';
import { col, now } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function POST(req) {
  try {
    if (!isAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, name, subject, message, imageUrl, orderId, updateStatus } = await req.json();
    if (!email || !message) {
      return NextResponse.json({ error: 'Email and message are required' }, { status: 400 });
    }

    let customerRequest = null;
    if (orderId) {
      try {
        const c = await col('customOrders');
        const oId = new ObjectId(orderId);
        const order = await c.findOne({ _id: oId });
        if (order) {
          customerRequest = order.user_feedback || order.msg_note || null;
        }
      } catch (err) {
        console.error('Error fetching order for reply:', err);
      }
    }

    const emailSubject = subject || 'Update regarding your request - BM2 Sipware';
    const mail = adminReplyMail({ name, message, imageUrl, customerRequest });

    const res = await sendMail(email, emailSubject, mail.html, { text: mail.text });
    if (!res.ok) {
      return NextResponse.json({ error: res.error || 'Failed to send email' }, { status: 500 });
    }

    if (orderId && updateStatus) {
      try {
        const c = await col('customOrders');
        const oId = new ObjectId(orderId);
        const updateFields = { status: updateStatus, updated_at: now() };
        if (imageUrl) {
          const order = await c.findOne({ _id: oId });
          if (order) {
            const proofs = order.proof_images || [];
            if (!proofs.includes(imageUrl)) {
              updateFields.proof_images = [...proofs, imageUrl];
            }
          }
        }
        await c.updateOne({ _id: oId }, { $set: updateFields });
      } catch (err) {
        console.error('Error updating order status from reply:', err);
      }
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
