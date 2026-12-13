import { col, now } from './db';
import { pushToQikink } from './qikink';
import { sendMail, orderMail, sendAdminAlert } from './mail';
import { makeOrderToken } from './auth';

export async function fulfil(orderInput) {
  const orders = await col('orders');
  const freshOrder = (await orders.findOne({ id: orderInput.id })) || orderInput;
  const accessToken = freshOrder.access_token || makeOrderToken(freshOrder.id);

  if (!freshOrder.access_token) {
    await orders.updateOne({ id: freshOrder.id }, { $set: { access_token: accessToken } });
  }

  // 1. Atomically count sold quantity once
  const soldClaim = await orders.findOneAndUpdate(
    { id: freshOrder.id, sold_counted: { $ne: true } },
    { $set: { sold_counted: true } }
  );
  if (soldClaim) {
    try {
      const p = await col('products');
      for (const i of freshOrder.items || []) {
        await p.updateOne(
          { $or: [{ id: i.id }, { slug: i.slug || i.id }] },
          { $inc: { sold: Number(i.qty || 1) } }
        );
      }
    } catch (e) {
      console.error('Error incrementing sold counts:', e.message);
    }
  }

  // 2. Push to Qikink if not already sent or currently in-flight
  const qikinkClaim = await orders.findOneAndUpdate(
    {
      id: freshOrder.id,
      qikink_status: { $nin: ['sent', 'sending'] },
    },
    { $set: { qikink_status: 'sending' } }
  );

  if (qikinkClaim) {
    try {
      const q = await pushToQikink(freshOrder);
      await orders.updateOne(
        { id: freshOrder.id },
        {
          $set: {
            qikink_order_id: String(q.order_id || q.id || ''),
            qikink_status: 'sent',
            status: freshOrder.status === 'placed' ? 'processing' : freshOrder.status,
            qikink_synced_at: now(),
          },
        }
      );
    } catch (e) {
      const errMsg = String(e?.message || e).slice(0, 300);
      await orders.updateOne(
        { id: freshOrder.id },
        { $set: { qikink_status: 'failed: ' + errMsg.slice(0, 200) } }
      );
      sendAdminAlert(
        `Qikink Push Failed for Order ${freshOrder.number}`,
        `Order ${freshOrder.number} (${freshOrder.id}) could not be pushed to Qikink.\nError: ${errMsg}`,
        { orderId: freshOrder.id, orderNumber: freshOrder.number, email: freshOrder.email }
      ).catch(() => {});
    }
  }

  // 3. Send order confirmation email once and record delivery status
  const emailClaim = await orders.findOneAndUpdate(
    {
      id: freshOrder.id,
      $or: [
        { confirmation_email_status: { $nin: ['sent', 'sending'] } },
        { confirmation_email_status: 'sending', confirmation_email_started_at: { $lt: new Date(Date.now() - 5 * 60 * 1000).toISOString() } },
      ],
    },
    { $set: { confirmation_email_status: 'sending', confirmation_email_started_at: now() } }
  );

  if (emailClaim) {
    const orderForMail = { ...freshOrder, access_token: accessToken };
    const mail = orderMail(orderForMail);
    const mailRes = await sendMail(freshOrder.email, mail.subject, mail.html, {
      text: mail.text,
    });

    await orders.updateOne(
      { id: freshOrder.id },
      {
        $set: {
          confirmation_email_sent: mailRes.ok,
          confirmation_email_status: mailRes.ok ? 'sent' : 'failed',
          email_status: mailRes.ok ? (mailRes.fallbackUsed ? 'sent_fallback' : 'sent') : 'failed',
          email_provider: mailRes.provider || 'none',
          email_error: mailRes.ok ? null : mailRes.error || 'Unknown email failure',
          email_sent_at: mailRes.ok ? now() : null,
        },
      }
    );
  }
}
