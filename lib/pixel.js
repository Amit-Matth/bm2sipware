export const META_PIXEL_ID = '1727257918991674';

export const fbq = (...args) => {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq(...args);
  }
};

export const trackPageView = () => {
  fbq('track', 'PageView');
};

export const trackAddToCart = (item) => {
  if (!item) return;
  const price = Number(item.price) || 0;
  const qty = Number(item.qty) || 1;
  fbq('track', 'AddToCart', {
    content_name: item.name || '',
    content_ids: [item.id || item.slug || item.cartKey || ''],
    content_type: 'product',
    value: price * qty,
    currency: 'INR',
  });
};

export const trackInitiateCheckout = (value, items = []) => {
  fbq('track', 'InitiateCheckout', {
    value: Number(value) || 0,
    currency: 'INR',
    content_ids: items.map(i => i.id || i.slug || i.cartKey).filter(Boolean),
    num_items: items.length,
  });
};

export const trackPurchase = (value, orderId, items = []) => {
  fbq('track', 'Purchase', {
    value: Number(value) || 0,
    currency: 'INR',
    content_ids: items.map(i => i.id || i.slug || i.cartKey).filter(Boolean),
    order_id: String(orderId || ''),
  });
};
