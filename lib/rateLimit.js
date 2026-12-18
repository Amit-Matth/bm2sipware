// Small in-memory rate limiter (per server instance).
// Good for one Node server / local dev. On serverless hosts (e.g. Vercel) each instance has its own
// memory, so for strong protection move the counters to Redis/Upstash or MongoDB.
const store = globalThis.__bm2RateStore || (globalThis.__bm2RateStore = new Map());

export function hit(key, { limit, windowMs }) {
  const t = Date.now();
  if (store.size > 5000) {
    for (const [k, v] of store) if (t > v.reset) store.delete(k);
  }
  const e = store.get(key);
  if (!e || t > e.reset) {
    store.set(key, { count: 1, reset: t + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  e.count += 1;
  if (e.count > limit) return { ok: false, remaining: 0, retryAfter: Math.ceil((e.reset - t) / 1000) };
  return { ok: true, remaining: limit - e.count, retryAfter: 0 };
}

export function clear(key) {
  store.delete(key);
}

export function clientIp(req) {
  const xff = req.headers.get('x-forwarded-for');
  return (xff ? xff.split(',')[0].trim() : req.headers.get('x-real-ip')) || 'unknown';
}

export function waitText(seconds) {
  const m = Math.ceil(seconds / 60);
  return m <= 1 ? 'a minute' : `${m} minutes`;
}
