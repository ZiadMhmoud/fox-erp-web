import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { setSession, setPending, safeNext, roleFor } from '@/lib/jwt';
import { verifyPassword } from '@/lib/password';
import { issueOtp } from '@/lib/otp';
import { sendOtpEmail } from '@/lib/mail';
import { rateLimit, clientIp } from '@/lib/rate';
import { logLogin } from '@/lib/activity';
import { signInSchema, parse } from '@/lib/schemas';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// تسجيل الدخول: البريد + كلمة المرور بتتتحقق من الـ DB. لو الإيميل لسه غير مؤكّد بنبعت كود جديد ونروح لصفحة التأكيد.
// مفيش إنشاء حسابات من هنا (الحساب بيتعمل من /api/auth/sign-up بس).
export async function POST(req) {
  // أي مدخل مش مطابق للـ schema بيرجع نفس الرسالة العامة (من غير تلميح)
  const p = parse(signInSchema, await req.json().catch(() => null));
  if (!p.ok) return fail('البريد أو كلمة المرور غير صحيحة', 401);
  const { email, password } = p.data;
  const b = p.data;

  const rl = rateLimit(`signin:${email}:${clientIp(req)}`, 8, 15 * 60 * 1000);
  if (!rl.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: rl.retryAfter });

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await verifyPassword(password, user?.passwordHash);
  if (!user || !ok) return fail('البريد أو كلمة المرور غير صحيحة', 401);

  const next = safeNext(b?.next);

  if (!user.emailVerified) {
    const otp = await issueOtp(email);
    if (otp.ok) {
      try {
        await sendOtpEmail(email, user.name, otp.code);
      } catch (e) {
        console.error('[mail] فشل إرسال الكود:', e.message);
        return fail('ما قدرناش نبعت كود التأكيد على الإيميل. حاول تاني.', 502);
      }
    }
    const res = NextResponse.json({ ok: true, needVerify: true, redirect: '/verify-otp', retryAfter: otp.retryAfter });
    setPending(res, email, next);
    return res;
  }

  const role = roleFor(email);
  user.lastLoginAt = new Date();
  if (user.role !== role && role === 'admin') user.role = role;
  await user.save();
  await logLogin(user, req);

  const res = NextResponse.json({ ok: true, redirect: next });
  setSession(res, user);
  return res;
}
