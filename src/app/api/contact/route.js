import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { contactSchema, parse } from '@/lib/schemas';
import { sendContactEmail } from '@/lib/mail';
import { sendWhatsApp } from '@/lib/whatsapp';
import { rateLimit, clientIp } from '@/lib/rate';

const json = (body, status = 200) => NextResponse.json(body, { status });

// فورم الدعم: تحقق على السيرفر + حد محاولات + إرسال حقيقي على واتساب والإيميل بالتوازي.
// بنعتبرها نجحت لو قناة واحدة وصلت. من غير أي قناة مضبوطة في الإنتاج بيرجّع خطأ صريح (مش "تم الإرسال" وهمي).
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!rl.ok) return json({ ok: false, error: 'محاولات كتير، حاول بعد شوية' }, 429);

  const p = parse(contactSchema, await req.json().catch(() => null));
  if (!p.ok) return json({ ok: false, error: p.error }, 400);

  const results = await Promise.allSettled([sendContactEmail(p.data), sendWhatsApp(p.data)]);
  results.forEach((r) => r.status === 'rejected' && console.error('[contact] فشل الإرسال:', r.reason?.message));

  const delivered = results.some((r) => r.status === 'fulfilled' && r.value.sent);
  const devOnly = process.env.NODE_ENV !== 'production' && results.every((r) => r.status === 'fulfilled'); // مفيش قنوات مضبوطة محليًا: الرسالة اتطبعت في الـ terminal
  if (!delivered && !devOnly) return json({ ok: false, error: 'ما قدرناش نبعت رسالتك دلوقتي. جرّب واتساب أو حاول بعد شوية.' }, 502);
  return json({ ok: true });
}
