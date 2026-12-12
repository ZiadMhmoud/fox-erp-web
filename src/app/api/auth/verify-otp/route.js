import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getPending, setSession, clearAuth, roleFor } from '@/lib/jwt';
import { checkOtp } from '@/lib/otp';
import { verifyOtpSchema, parse } from '@/lib/schemas';
import { logLogin } from '@/lib/activity';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// تأكيد الـ OTP: الإيميل بييجي من كوكي fox_pending الموقّع (مش من الطلب)، والكود بيتقارن بالـ hash في الـ DB.
export async function POST(req) {
  const pending = await getPending();
  if (!pending) return fail('انتهت الجلسة، ابدأ من تاني', 401, { restart: true });

  const p = parse(verifyOtpSchema, await req.json().catch(() => null));
  if (!p.ok) return fail(p.error);
  const { code } = p.data;

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  const r = await checkOtp(pending.email, code);
  if (!r.ok) {
    if (r.reason === 'expired') return fail('الكود انتهى أو اتقفل. اطلب كود جديد.', 410, { expired: true });
    return fail(r.left > 0 ? `الكود غير صحيح (فاضل ${r.left} محاولات)` : 'الكود غير صحيح. اطلب كود جديد.', 400, { left: r.left });
  }

  const user = await User.findOneAndUpdate(
    { email: pending.email },
    { emailVerified: true, lastLoginAt: new Date(), ...(roleFor(pending.email) === 'admin' && { role: 'admin' }) },
    { new: true },
  );
  if (!user) return fail('الحساب مش موجود', 404);

  await logLogin(user, req); // أول دخول بعد تأكيد الإيميل
  revalidateTag('admin-stats', { expire: 0 }); // الأدمن يشوف المستخدم الجديد فورًا
  const res = NextResponse.json({ ok: true, redirect: pending.next });
  setSession(res, user);
  res.cookies.set('fox_pending', '', { path: '/', maxAge: 0 });
  return res;
}
