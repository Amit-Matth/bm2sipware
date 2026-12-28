import { NextResponse } from 'next/server';
import { col, now } from '@/lib/db';
import { getQikinkOrderStatus } from '@/lib/qikink';
import { sendMail, deliveryMail } from '@/lib/mail';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const providedSecret = url.searchParams.get('secret') || req.headers.get('x-cron-secret') || '';
    const validSecret = process.env.CRON_SECRET || process.env.QIKINK_WEBHOOK_SECRET || 'sipware_cron_sync_2026';

    if (providedSecret !== validSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ordersCol = await col('orders');
    const activeOrders = await ordersCol.find({
      $or: [
        { qikink_sent: true },
        { qikink_status: { $exists: true, $ne: null, $nin: ['pending_manual_review'], $not: /^failed/i } },
      ],
      status: { $nin: ['delivered', 'cancelled'] },
    }).toArray();

    let updatedCount = 0;

    for (const o of activeOrders) {
      if (!o.number) continue;
      const qData = await getQikinkOrderStatus(o.number);
      if (qData && qData.status) {
        const qStatus = String(qData.status).toLowerCase();
        const trackingUrl = qData.shipping?.tracking_link || qData.tracking_link || null;
        const nextStatus = qStatus.includes('deliver')
          ? 'delivered'
          : qStatus.includes('ship') || qStatus.includes('dispatch') || qStatus.includes('live') || qStatus.includes('picked') || qStatus.includes('transit')
          ? 'shipped'
          : o.status;

        if (nextStatus !== o.status || (trackingUrl && !o.tracking_url)) {
          const updateFields = {
            qikink_status: qData.status,
            tracking_url: trackingUrl || o.tracking_url || null,
            status: nextStatus,
            qikink_updated_at: now(),
          };
          await ordersCol.updateOne({ id: o.id }, { $set: updateFields });
          updatedCount++;

          const updatedO = { ...o, ...updateFields };
          if (nextStatus === 'delivered' && !o.delivery_email_sent) {
            const mail = deliveryMail(updatedO);
            const mailRes = await sendMail(o.email, mail.subject, mail.html, { text: mail.text });
            if (mailRes.ok) await ordersCol.updateOne({ id: o.id }, { $set: { delivery_email_sent: true } });
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      activeOrdersChecked: activeOrders.length,
      updatedCount,
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    console.error('Cron order sync error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
