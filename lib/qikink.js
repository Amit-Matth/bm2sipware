const base = () => process.env.QIKINK_BASE_URL || 'https://api.qikink.com/';

async function token() {
  const clientId = process.env.QIKINK_CLIENT_ID || '973264888540048';
  const clientSecret = process.env.QIKINK_CLIENT_SECRET || '083e410ef2396596e338beab24e3c37b5cf1a10f7cf82792e8d42863a28ef44c';
  const r = await fetch(base() + '/api/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({ClientId: clientId, client_secret: clientSecret})
  });
  const j = await r.json();
  if (!j.Accesstoken) throw new Error('Qikink auth failed: ' + JSON.stringify(j));
  return j.Accesstoken;
}

export async function pushToQikink(o) {
  const clientId = process.env.QIKINK_CLIENT_ID || '973264888540048';
  const t = await token();
  const [first, ...rest] = (o.name || 'Customer').split(' ');
  const a = o.address || {};

  const body = {
    order_number: (o.number || 'MUG').slice(0, 15),
    qikink_shipping: '1',
    gateway: o.payment_mode === 'cod' ? 'COD' : 'Prepaid',
    total_order_value: String(o.total || 0),
    line_items: o.items.map(i => {
      const sku = String(i.qikink_sku || i.sku || '').trim();
      if (!sku) {
        throw new Error(`Missing Qikink SKU for item "${i.name || i.id || 'unknown'}" in order ${o.number || o.id}`);
      }
      return {
        search_from_my_products: 1,
        quantity: String(i.qty || 1),
        price: String(i.price || 0),
        sku
      };
    }),
    add_ons: [
      {
        box_packing: 1,
        gift_wrap: o.gift_packaging ? 1 : 0,
        rush_order: 0,
        custom_letter: 0
      }
    ],
    shipping_address: {
      first_name: first || 'Customer',
      last_name: rest.join(' ') || '.',
      address1: a.line1 || 'Address',
      address2: a.line2 || '',
      phone: o.phone || '9050722816',
      email: o.email || 'ankitmatth101@gmail.com',
      city: a.city || 'Gurugram',
      zip: a.pincode || '122001',
      province: a.state || 'Haryana',
      country_code: 'IN'
    }
  };

  const r = await fetch(base() + '/api/order/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ClientId: clientId,
      Accesstoken: t
    },
    body: JSON.stringify(body)
  });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j));
  return j;
}

export async function getQikinkOrderStatus(orderNumber) {
  try {
    const clientId = process.env.QIKINK_CLIENT_ID || '973264888540048';
    const t = await token();
    const r = await fetch(base() + `/api/order/list?order_reference_no=${encodeURIComponent(orderNumber)}`, {
      method: 'GET',
      headers: {
        ClientId: clientId,
        Accesstoken: t
      }
    });
    const j = await r.json();
    if (r.ok && j.success && Array.isArray(j.data) && j.data.length > 0) {
      return j.data[0];
    }
    return null;
  } catch (e) {
    console.error('Qikink order status fetch error:', e);
    return null;
  }
}

