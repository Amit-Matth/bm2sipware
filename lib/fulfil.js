import { col, now } from './db';
import { pushToQikink } from './qikink';
import { sendMail, orderMail, sendAdminAlert, processingMail } from './mail';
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
      qikink_sent: { $ne: true },
      qikink_status: { $ne: 'sending' },
    },
    { $set: { qikink_status: 'sending' } }
  );

  if (qikinkClaim) {
    try {
      // Sync item SKUs from latest products catalog before pushing to Qikink
      try {
        const productsCol = await col('products');
        const allProducts = await productsCol.find({}).toArray();
        let itemsUpdated = false;
        for (const i of freshOrder.items || []) {
          const p = allProducts.find(x =>
            (i.id && (String(x._id) === String(i.id) || String(x.id) === String(i.id))) ||
            (i.slug && x.slug === i.slug) ||
            (i.name && (x.title === i.name || x.name === i.name))
          );
          if (p && p.qikink_sku) {
            if (i.qikink_sku !== p.qikink_sku) {
              i.qikink_sku = p.qikink_sku;
              itemsUpdated = true;
            }
          }
        }
        if (itemsUpdated) {
          await orders.updateOne(
            { id: freshOrder.id },
            { $set: { items: freshOrder.items } }
          );
        }
      } catch (err) {
        console.error('Error refreshing item SKUs from products catalog:', err.message);
      }

      const q = await pushToQikink(freshOrder);
      const newStatus = (freshOrder.status === 'placed' || !freshOrder.status || freshOrder.status === 'retry_pending' || String(freshOrder.status).startsWith('failed')) ? 'processing' : freshOrder.status;
      await orders.updateOne(
        { id: freshOrder.id },
        {
          $set: {
            qikink_order_id: String(q.order_id || q.id || ''),
            qikink_status: 'sent',
            qikink_sent: true,
            status: newStatus,
            qikink_synced_at: now(),
          },
        }
      );

      if (newStatus === 'processing' && !freshOrder.processing_email_sent && freshOrder.email) {
        try {
          const pMail = processingMail({ ...freshOrder, status: newStatus }, q.order_id || q.id);
          const mailRes = await sendMail(freshOrder.email, pMail.subject, pMail.html, { text: pMail.text });
          if (mailRes.ok) {
            await orders.updateOne({ id: freshOrder.id }, { $set: { processing_email_sent: true } });
          }
        } catch (mailErr) {
          console.error('Error sending processing email from fulfil:', mailErr.message);
        }
      }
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
