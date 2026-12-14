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
