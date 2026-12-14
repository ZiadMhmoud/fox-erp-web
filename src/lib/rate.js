import RateLimit from '@/models/RateLimit';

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

// نسخة على الـ DB: بتشتغل صح مع أكتر من instance (الذاكرة لوحدها مش كفاية على Vercel). نافذة ثابتة (fixed window).
// لازم connectDB() يكون اتنادى قبلها. لو الـ DB وقعت بنسمح (fail-open): الراوت نفسه بيفشل أصلًا من غير DB.
export async function rateLimitDb(key, max, windowMs) {
  const now = Date.now();
  const win = Math.floor(now / windowMs);
  const end = (win + 1) * windowMs;
  try {
    const doc = await RateLimit.findOneAndUpdate(
      { key: `${key}:${win}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(end + 60_000) } },
      { upsert: true, new: true },
    ).lean();
    if (doc.count > max) return { ok: false, retryAfter: Math.max(1, Math.ceil((end - now) / 1000)) };
  } catch (e) {
    if (e?.code !== 11000) console.warn('[rate] DB limiter فشل:', e.message); // 11000 = سباق على أول إدخال: عادي
  }
  return { ok: true };
}
