// حد محاولات بسيط في الذاكرة (instance واحد). shortcut: لو الموقع اتشغّل على أكتر من instance استبدله بـ Redis/Mongo.
const hits = (globalThis.__rate ??= new Map());

export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  if (hits.size > 20000) for (const [k, v] of hits) if (now - v[v.length - 1] > 3600_000) hits.delete(k); // يمنع تضخم الذاكرة تحت ترافيك/هجوم بمفاتيح كتير
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - arr[0])) / 1000) };
  }
  arr.push(now);
  hits.set(key, arr);
  return { ok: true };
}

// آخر عنوان في x-forwarded-for هو اللي أضافه الـ proxy بتاعنا (الأول ممكن العميل يزوّره ويتخطى حد المحاولات). shortcut: بافتراض proxy واحد قدام السيرفر.
export const clientIp = (req) => req.headers.get('x-forwarded-for')?.split(',').pop().trim() || req.headers.get('x-real-ip') || 'local';
