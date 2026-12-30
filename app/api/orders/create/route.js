import { col, list, now } from '@/lib/db';
import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { quote } from '@/lib/coupon';
import { fulfil } from '@/lib/fulfil';
import { getAuthUser, makeOrderToken, makeUserToken } from '@/lib/auth';
import { sendAdminAlert } from '@/lib/mail';
import {
  calcDeliveryFee,
  calcHandlingFee
} from '@/lib/format';

const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function POST(req) {
  try {
    const { customer: c, address: a, items, coupon, mode } = await req.json();

    const cleanPhone = String(c?.phone || '')
      .replace(/[\s\-()]/g, '')
      .replace(/^(\+91|91|0)/, '');

    if (
      !c?.name ||
      !/^\S+@\S+\.\S+$/.test(String(c.email || '').trim()) ||
      !/^\d{10}$/.test(cleanPhone) ||
      !/^\d{6}$/.test(String(a?.pincode || '').trim()) ||
      !a?.line1 ||
      !a?.city ||
      !a?.state
    ) {
      return bad('Please check your contact and address details.');
    }

    if (!['online', 'cod'].includes(mode) || !Array.isArray(items) || !items.length) {
      return bad('Invalid order.');
    }

    const rawIds = items.map(i => String(i.id || '').trim()).filter(Boolean);
    const objectIds = rawIds
      .filter(id => /^[a-fA-F0-9]{24}$/.test(id))
      .map(id => new ObjectId(id));

    const ps = await list(
      'products',
      {
        active: { $ne: false },
        $or: [
          { slug: { $in: rawIds } },
          { id: { $in: rawIds } },
          ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
        ],
      },
      {}
    );

    const gc = await (await col('globalConfigs')).findOne({}) || {};
    const genDiscount = Number(gc.gen_discount ?? 0);
    const saleDiscount = Number(gc.sale_discount ?? 0);
    const defaultDiscountSum = genDiscount + saleDiscount;

    const missingSkuProducts = [];
    const lines = items.map(i => {
      const idStr = String(i.id || '').trim();
      const slugStr = String(i.slug || '').trim();

      if (i.custom_order_id || idStr === 'custom-print' || slugStr === 'custom-print') {
        const sku = String(i.qikink_sku || 'UMCM-Wh-11oz').trim();
        const q = Math.min(20, Math.max(1, parseInt(i.qty, 10) || 1));
        const unitPrice = Number(i.price || i.original_price || 308);
        const printedPrice = unitPrice + defaultDiscountSum;
        return {
          id: i.custom_order_id || i.id || 'custom-print',
          custom_order_id: i.custom_order_id || i.id,
          slug: 'custom-print',
          name: i.name || i.title || 'Custom Drinkware (Approved Design)',
          price: unitPrice,
          printed_price: printedPrice,
          qty: q,
          qikink_sku: sku,
          design_url: i.design_url || i.image,
          image: i.image || i.cover_img,
        };
      }

      const p = ps.find(x =>
        (x.slug && (x.slug === idStr || x.slug === slugStr)) ||
        (x._id && String(x._id) === idStr) ||
        (x.id && String(x.id) === idStr)
      );
      if (!p) return undefined;
      const sku = String(p.qikink_sku || p.sku || 'UMCM-Wh-11oz').trim();
      const q = Math.min(20, Math.max(1, parseInt(i.qty, 10) || 1));
      const unitPrice = Number(p.original_price ?? p.price ?? 0);
      const printedPrice = unitPrice + defaultDiscountSum;
      return {
        id: p._id || p.id,
        slug: p.slug,
        name: p.title || p.name,
        price: unitPrice,
        printed_price: printedPrice,
        qty: q,
        qikink_sku: sku,
        design_url: p.design_url || p.design_img,
        image: p.cover_img || p.images?.[0],
      };
    });

    if (lines.includes(undefined)) {
      return bad('A product in your cart is no longer available.');
    }

    if (missingSkuProducts.length > 0) {
      const itemSummary = missingSkuProducts.map(x => `${x.name} (${x.slug || x.id})`).join(', ');
      sendAdminAlert(
        'Order Blocked: Missing Qikink SKU',
        `An order attempt was blocked because one or more products are missing qikink_sku.\n\nCustomer: ${c.name} (${c.email}, ${cleanPhone})\nMode: ${mode}\nMissing SKU Product(s): ${itemSummary}`,
        { customerEmail: c.email, mode, missingSkuProducts }
      ).catch(() => {});
      return bad('One of the selected products is currently unavailable for fulfillment. Please contact support.', 422);
    }

    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const totalQty = lines.reduce((s, l) => s + l.qty, 0);

    if (mode === 'cod' && totalQty > 2) {
      return bad(
        'Cash on Delivery (COD) is available for up to 2 items only. Please select Online (Prepaid) for orders with 3 or more items.'
      );
    }

    const couponCode = coupon ? String(coupon).trim().toUpperCase() : null;
    let discount = 0;
    if (couponCode) {
      const qRes = await quote(couponCode, subtotal);
      if (qRes.error) return bad(qRes.error, 400);
      discount = Number(qRes.discount || 0);
    }

    const prepaidDiscountValue = mode === 'online' ? Number(gc.prepaid_discount ?? 50) : 0;
    const codFeeValue = mode === 'cod' ? Number(gc.cod_fee ?? gc.prepaid_discount ?? 50) : 0;

    const enableDelivery = Boolean(gc.enable_delivery_fee);
    const deliveryFeeAmt = Number(gc.delivery_fee_amount || 30);
    const enableHandling = Boolean(gc.enable_handling_fee);
    const handlingFeeAmt = Number(gc.handling_fee_amount || 20);

    const deliveryFee = enableDelivery ? deliveryFeeAmt : 0;
    const handlingFee = enableHandling ? handlingFeeAmt : 0;
    const giftFee = 0;

    const total = Math.max(0, Math.round(subtotal - discount - prepaidDiscountValue + deliveryFee + handlingFee + giftFee + codFeeValue));
    const number = 'MUG' + Date.now().toString(36).toUpperCase();
    const orderId = crypto.randomUUID();
    const accessToken = makeOrderToken(orderId);
    const authUser = await getAuthUser(req);
    const orderEmail = String(authUser?.email || c.email).toLowerCase().trim();
    const hasCustomItem = lines.some(l => l.custom_order_id || l.slug === 'custom-print');

    const o = {
      id: orderId,
      access_token: accessToken,
      user_id: authUser?._id || null,
      number,
      name: String(c.name).trim(),
      email: orderEmail,
      phone: cleanPhone,
      address: {
        line1: String(a.line1).trim(),
        line2: String(a.line2 || '').trim(),
        city: String(a.city).trim(),
        state: String(a.state).trim(),
        pincode: String(a.pincode).trim(),
      },
      items: lines,
      subtotal,
      delivery_fee: deliveryFee,
      handling_fee: handlingFee,
      gift_fee: 0,
      gift_packaging: false,
      prepaid_discount: prepaidDiscountValue,
      cod_fee: codFeeValue,
      discount,
      total,
      coupon: couponCode,
      sale_title: String(gc.sale_title || 'Christmas Special').trim(),
      payment_mode: mode,
      payment_status: mode === 'cod' ? 'cod_pending' : 'pending',
      status: 'placed',
      qikink_status: hasCustomItem ? 'pending_manual_review' : undefined,
      created_at: now(),
    };

    const orders = await col('orders');
    await orders.insertOne({ ...o });

    sendAdminAlert(
      mode === 'cod'
        ? `New COD Order Placed: #${number}`
        : `New Online Order Initiated [Payment Pending]: #${number}`,
      `Customer: ${c.name} (${c.email}, ${cleanPhone})\nOrder Number: ${number}\nTotal: ₹${total}\nMode: ${mode.toUpperCase()}\nPayment Status: ${mode === 'cod' ? 'COD Pending' : 'Pending Payment'}\nItems:\n${lines.map(l => `- ${l.name} x${l.qty} (₹${l.price})`).join('\n')}`,
      { orderId, number, total, customerEmail: c.email }
    ).catch(() => {});

    if (hasCustomItem) {
      try {
        const coCol = await col('customOrders');
        const customLine = lines.find(l => l.custom_order_id || l.slug === 'custom-print');
        if (customLine) {
          const cid = customLine.custom_order_id || customLine.id;
          let coId;
          try { coId = new ObjectId(cid); } catch {}
          const filter = {
            $or: [
              ...(coId ? [{ _id: coId }] : []),
              ...(cid ? [{ _id: cid }] : []),
              { email: orderEmail, status: { $in: ['approved', 'proof_sent', 'pending_review'] } }
            ]
          };
          await coCol.updateOne(
            filter,
            { $set: { status: 'order_placed', order_id: orderId, updated_at: now() } }
          );
        }
      } catch (err) {
        console.error('Error linking custom order:', err);
      }
    }

    let addressSaved = false;
    if (authUser && a?.line1 && a?.city && a?.pincode) {
      try {
        const usersCol = await col('users');
        const userDoc = await usersCol.findOne({ _id: new ObjectId(authUser._id) });
        if (userDoc) {
          const existingAddrs = Array.isArray(userDoc.addresses) ? userDoc.addresses : [];
          const isDuplicate = existingAddrs.some(
            addr => String(addr.street || addr.line1 || '').toLowerCase() === String(a.line1).toLowerCase() &&
                    String(addr.pincode || '') === String(a.pincode)
          );
          const updateFields = { email_verified: true };
          if (!isDuplicate) {
            const newAddr = {
              id: 'addr_' + Date.now().toString(36),
              tag: existingAddrs.length === 0 ? 'Home' : `Address #${existingAddrs.length + 1}`,
              street: String(a.line1).trim(),
              line2: String(a.line2 || '').trim(),
              city: String(a.city).trim(),
              state: String(a.state).trim(),
              pincode: String(a.pincode).trim(),
              phone: cleanPhone,
              isDefault: existingAddrs.length === 0
            };
            updateFields.addresses = [...existingAddrs, newAddr];
            addressSaved = true;
          }
          await usersCol.updateOne(
            { _id: new ObjectId(authUser._id) },
            { $set: updateFields }
          );
        }
      } catch (err) {
        console.error('Auto-save address error:', err);
      }
    }

    let autoLoginUserId = authUser?._id || null;
    if (!authUser && c?.email) {
      try {
        const cleanEmail = String(c.email).toLowerCase().trim();
        const usersCol = await col('users');
        let uDoc = await usersCol.findOne({ email: cleanEmail });
        if (!uDoc) {
          const newUser = {
            name: String(c.name).trim(),
            email: cleanEmail,
            phone: cleanPhone,
            email_verified: true,
            addresses: [{
              id: 'addr_' + Date.now().toString(36),
              tag: 'Home',
              street: String(a.line1).trim(),
              line2: String(a.line2 || '').trim(),
              city: String(a.city).trim(),
              state: String(a.state).trim(),
              pincode: String(a.pincode).trim(),
              phone: cleanPhone,
              isDefault: true
            }],
            created_at: now()
          };
          const insRes = await usersCol.insertOne(newUser);
          autoLoginUserId = insRes.insertedId.toString();
        } else {
          autoLoginUserId = uDoc._id.toString();
          await usersCol.updateOne(
            { _id: uDoc._id },
            { $set: { email_verified: true } }
          );
        }

        if (autoLoginUserId) {
          await orders.updateOne(
            { id: o.id },
            { $set: { user_id: autoLoginUserId } }
          );
        }
      } catch (err) {
        console.error('Auto-account creation error:', err);
      }
    }

    const attachAuthCookie = (res) => {
      if (!authUser && autoLoginUserId) {
        res.cookies.set('user', makeUserToken(autoLoginUserId), {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 604800,
        });
      }
      return res;
    };

    if (mode === 'cod') {
      await fulfil(o);
      return attachAuthCookie(NextResponse.json({ id: o.id, number, token: accessToken, addressSaved }));
    }

    const allowMock = process.env.NODE_ENV === 'test';
    const roAmount = total * 100;
    let roId;

    try {
      if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new Error('Razorpay credentials are not configured');
      }
      const rz = new Razorpay({
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const ro = await rz.orders.create({
        amount: roAmount,
        currency: 'INR',
        receipt: number,
        notes: { order_id: o.id, order_number: number, email: o.email },
      });
      roId = ro.id;
    } catch (rzErr) {
      const rzMsg = rzErr?.error?.description || rzErr?.message || String(rzErr);
      if (allowMock) {
        console.warn('Razorpay test mock order used:', rzMsg);
        roId = 'order_mock_' + Date.now();
      } else {
        await orders.updateOne(
          { id: o.id },
          { $set: { payment_status: 'failed', status: 'payment_init_failed', payment_error: rzMsg } }
        );
        sendAdminAlert(
          `Razorpay Payment Gateway Error (${number})`,
          `We are currently facing some technical issues related to payment processing for order ${number} (${o.email}, ₹${total}).\nRazorpay Error: ${rzMsg}`,
          { orderId: o.id, number, total, recipient: 'amitmatth121@gmail.com' }
        ).catch(() => {});
        return bad('Our connection with third-party payment gateway is not established. We are working on a fix as soon as possible, please choose Cash on Delivery (COD) or try again later.', 502);
      }
    }

    await orders.updateOne({ id: o.id }, { $set: { razorpay_order_id: roId } });

    return attachAuthCookie(NextResponse.json({
      id: o.id,
      number,
      token: accessToken,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: roAmount,
      razorpay_order_id: roId,
      addressSaved,
    }));
  } catch (e) {
    console.error('Order creation error:', e);
    sendAdminAlert('Order Creation Server Error', e?.stack || e?.message || String(e)).catch(() => {});
    return bad(e.message || 'Server error during order creation', 500);
  }
}
