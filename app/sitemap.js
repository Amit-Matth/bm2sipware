import { list } from '@/lib/db';

export default async function sitemap() {
  const baseUrl = 'https://sipware.bm2group.in';

  let products = [];
  try {
    products = await list('products', {
      $or: [
        { assigned_user_email: { $exists: false } },
        { assigned_user_email: '' },
        { assigned_user_email: null }
      ]
    }, { limit: 1000 }) || [];
  } catch (e) {
    products = [];
  }

  const productEntries = products.map((product) => ({
    url: `${baseUrl}/product/${product.slug || product._id}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const routes = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/deals',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.9,
  }));

  return [...routes, ...productEntries];
}
