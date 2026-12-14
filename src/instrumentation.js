// بيشتغل مرة عند تشغيل السيرفر: في الإنتاج بيرفض يقوم لو إعدادات أساسية ناقصة (أحسن من أخطاء غامضة تحت الترافيك).
export function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NODE_ENV !== 'production') return;
  const e = process.env;
  const fatal = [];
  if (!e.JWT_SECRET || e.JWT_SECRET.length < 32) fatal.push('JWT_SECRET (32+ حرف)');
  if (!/^mongodb(\+srv)?:\/\/[^/@\s]+:[^/@\s]+@/.test(e.MONGODB_URI || '')) fatal.push('MONGODB_URI بيوزر وباسورد');
  if (!(e.NEXT_PUBLIC_SITE_URL || '').startsWith('https://')) fatal.push('NEXT_PUBLIC_SITE_URL بـ https');
  if (!e.ADMIN_EMAILS) fatal.push('ADMIN_EMAILS');
  if (fatal.length) throw new Error(`إعدادات الإنتاج ناقصة: ${fatal.join('، ')}`);
  if (!e.SMTP_HOST) console.warn('[config] SMTP مش مضبوط: كود التأكيد مش هيتبعت');
  if (!e.REVALIDATE_SECRET) console.warn('[config] REVALIDATE_SECRET مش مضبوط: /api/revalidate مقفول');
}

// تنبيه فوري على أخطاء السيرفر: بيتسجّل في Vercel Logs، ولو ALERT_WEBHOOK_URL مضبوط (Discord أو Slack أو Telegram bridge) بيبعت رسالة قصيرة.
// من غير بيانات شخصية: المسار من غير query، ورسالة الخطأ بس. shortcut: تنبيه واحد في الدقيقة لكل instance عشان ما نغرقش القناة. لو عايز تفاصيل وتجميع استخدم Sentry.
let lastAlert = 0;
export async function onRequestError(err, request, context) {
  const msg = (err instanceof Error ? err.message : String(err)).slice(0, 300);
  const path = String(request?.path || '').split('?')[0];
  console.error('[onRequestError]', context?.routeType, path, msg);
  const url = process.env.ALERT_WEBHOOK_URL;
  if (!url || Date.now() - lastAlert < 60_000) return;
  lastAlert = Date.now();
  const text = `Fox ERP: خطأ سيرفر في ${path} (${context?.routeType || '-'})\n${msg}`;
  await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text, text }), signal: AbortSignal.timeout(3000) }).catch(() => {});
}
