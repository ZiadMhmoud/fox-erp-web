// حد محاولات بسيط في الذاكرة (instance واحد). shortcut: لو الموقع اتشغّل على أكتر من instance استبدله بـ Redis/Mongo.
const hits = (globalThis.__rate ??= new Map());

export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - arr[0])) / 1000) };
  }
  arr.push(now);
  hits.set(key, arr);
  return { ok: true };
}

export const clientIp = (req) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
