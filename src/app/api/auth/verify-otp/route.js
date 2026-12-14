import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { connectDB } from '@/lib/db';
import { getPending, setSession, roleFor, ensureSoleAdmin, landingFor, invalidateUser, PENDING_COOKIE_NAME } from '@/lib/jwt';
import { checkOtp } from '@/lib/otp';
import { rateLimitDb, clientIp } from '@/lib/rate';
import { verifyOtpSchema, parse } from '@/lib/schemas';
import { notify } from '@/lib/notify';
import { logLogin } from '@/lib/activity';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// تأكيد الـ OTP: الإيميل بييجي من كوكي fox_pending الموقّع (مش من الطلب)، والكود بيتقارن بالـ hash في الـ DB.
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  const pending = await getPending();
  if (!pending) return fail('انتهت الجلسة، ابدأ من تاني', 401, { restart: true });

  const p = parse(verifyOtpSchema, await req.json().catch(() => null));
  if (!p.ok) return fail(p.error);
  const { code } = p.data;

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  // 30 محاولة/15 دقيقة لكل IP (فوق حد الـ 5 محاولات لكل كود): يمنع تدوير أكواد جديدة لتخمين متكرر
  const rl = await rateLimitDb(`otp:ip:${clientIp(req)}`, 30, 15 * 60 * 1000);
  if (!rl.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: rl.retryAfter });

  const r = await checkOtp(pending.email, code);
  if (!r.ok) {
    if (r.reason === 'expired') return fail('الكود انتهى أو اتقفل. اطلب كود جديد.', 410, { expired: true });
    return fail(r.left > 0 ? `الكود غير صحيح (فاضل ${r.left} محاولات)` : 'الكود غير صحيح. اطلب كود جديد.', 400, { left: r.left });
  }

  const role = roleFor(pending.email);
  if (role === 'admin') await ensureSoleAdmin(pending.email);
  const wasVerified = !!(await User.exists({ email: pending.email, emailVerified: true }));
  const user = await User.findOneAndUpdate(
    { email: pending.email },
    { emailVerified: true, lastLoginAt: new Date(), role },
    { new: true },
  );
  if (!user) return fail('الحساب مش موجود', 404);

  if (!wasVerified) await notify('signup', `مستخدم جديد: ${user.name}`, `${user.email} · من: ${user.referral}`, user.email);
  invalidateUser(user.email);
  await logLogin(user, req); // أول دخول بعد تأكيد الإيميل
  revalidateTag('admin-stats', { expire: 0 }); // الأدمن يشوف المستخدم الجديد فورًا
  const res = NextResponse.json({ ok: true, redirect: landingFor(user.role, pending.next) });
  setSession(res, user);
  res.cookies.set(PENDING_COOKIE_NAME, '', { path: '/', maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
  return res;
}
