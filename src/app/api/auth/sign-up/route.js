import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { connectDB } from '@/lib/db';
import { setPending, safeNext } from '@/lib/jwt';
import { hashPassword } from '@/lib/password';
import { signUpSchema, parse } from '@/lib/schemas';
import { issueOtp, dropOtp } from '@/lib/otp';
import { sendOtpEmail, mailConfigured } from '@/lib/mail';
import { rateLimit, rateLimitDb, clientIp } from '@/lib/rate';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// إنشاء حساب: التحقق كله على السيرفر (الفورم مجرد واجهة). الحساب بيفضل غير مؤكّد لحد ما الـ OTP يتأكد.
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  const rl = rateLimit(`signup:${clientIp(req)}`, 10, 15 * 60 * 1000);
  if (!rl.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: rl.retryAfter });

  // zod: أنواع صارمة + حقول مجهولة مرفوضة. بعد كده كل القيم strings نضيفة (مفيش operators في استعلامات Mongo)
  const p = parse(signUpSchema, await req.json().catch(() => null));
  if (!p.ok) return fail(p.error);
  const { name, email, password, referral } = p.data;
  const b = p.data;

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  const dbl = await rateLimitDb(`su:ip:${clientIp(req)}`, 10, 15 * 60 * 1000); // مشترك بين الـ instances
  if (!dbl.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: dbl.retryAfter });

  const existing = await User.findOne({ email });
  if (existing?.emailVerified) return fail('فيه حساب بالبريد ده، سجّل دخولك', 409);

  const passwordHash = await hashPassword(password);
  try {
    if (existing) {
      Object.assign(existing, { name, passwordHash, referral });
      await existing.save();
    } else await User.create({ name, email, passwordHash, referral });
  } catch (e) {
    if (e?.code === 11000) return fail('فيه حساب بالبريد ده، سجّل دخولك', 409);
    throw e;
  }

  const otp = await issueOtp(email);
  let dev = false;
  if (otp.ok) {
    try {
      dev = (await sendOtpEmail(email, name, otp.code)).dev === true;
    } catch (e) {
      console.error('[mail] فشل إرسال الكود:', e.code, e.responseCode, e.message);
      await dropOtp(email);
      return fail('ما قدرناش نبعت الكود على الإيميل. تأكد من البريد وحاول تاني.', 502);
    }
  }

  const res = NextResponse.json({ ok: true, redirect: '/verify-otp', retryAfter: otp.retryAfter, devMail: dev && !mailConfigured() });
  setPending(res, email, safeNext(b?.next));
  return res;
}
