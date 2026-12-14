import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { connectDB } from '@/lib/db';
import { setSession, setPending, safeNext, roleFor, ensureSoleAdmin, landingFor, invalidateUser } from '@/lib/jwt';
import { verifyPassword } from '@/lib/password';
import { issueOtp, dropOtp } from '@/lib/otp';
import { sendOtpEmail } from '@/lib/mail';
import { rateLimit, rateLimitDb, clientIp } from '@/lib/rate';
import { logLogin } from '@/lib/activity';
import { signInSchema, parse } from '@/lib/schemas';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// تسجيل الدخول: البريد + كلمة المرور بتتتحقق من الـ DB. لو الإيميل لسه غير مؤكّد بنبعت كود جديد ونروح لصفحة التأكيد.
// مفيش إنشاء حسابات من هنا (الحساب بيتعمل من /api/auth/sign-up بس).
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  // أي مدخل مش مطابق للـ schema بيرجع نفس الرسالة العامة (من غير تلميح)
  const p = parse(signInSchema, await req.json().catch(() => null));
  if (!p.ok) return fail('البريد أو كلمة المرور غير صحيحة', 401);
  const { email, password } = p.data;
  const b = p.data;

  const rl = rateLimit(`signin:${email}:${clientIp(req)}`, 8, 15 * 60 * 1000);
  if (!rl.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: rl.retryAfter });

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  // حدود على الـ DB (مشتركة بين كل الـ instances): لكل إيميل (يوقف تخمين موزّع من IPs كتير) ولكل IP (يوقف تجريب إيميلات كتير)
  const byEmail = await rateLimitDb(`si:e:${email}`, 10, 15 * 60 * 1000);
  const byIp = await rateLimitDb(`si:ip:${clientIp(req)}`, 30, 15 * 60 * 1000);
  const lim = byEmail.ok ? byIp : byEmail;
  if (!lim.ok) return fail('محاولات كتير، حاول بعد شوية', 429, { retryAfter: lim.retryAfter });

  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await verifyPassword(password, user?.passwordHash); // بيتنفذ حتى لو المستخدم مش موجود: نفس زمن الرد
  // shortcut: رسالة "مش موجود" بتكشف إن الإيميل مسجّل أو لا (user enumeration). مقبول هنا بطلب صاحب المشروع، والـ rate limit فوق بيحدّ التخمين.
  if (!user) return fail('الحساب ده مش موجود، أنشئ حساب جديد', 404, { noAccount: true });
  if (!ok) return fail('البريد أو كلمة المرور غير صحيحة', 401);

  const next = safeNext(b?.next);

  if (!user.emailVerified) {
    const otp = await issueOtp(email);
    if (otp.ok) {
      try {
        await sendOtpEmail(email, user.name, otp.code);
      } catch (e) {
        console.error('[mail] فشل إرسال الكود:', e.code, e.responseCode, e.message);
        await dropOtp(email);
        return fail('ما قدرناش نبعت كود التأكيد على الإيميل. حاول تاني.', 502);
      }
    }
    const res = NextResponse.json({ ok: true, needVerify: true, redirect: '/verify-otp', retryAfter: otp.retryAfter });
    setPending(res, email, next);
    return res;
  }

  const role = roleFor(email);
  if (role === 'admin') await ensureSoleAdmin(email);
  user.lastLoginAt = new Date();
  user.role = role; // ADMIN_EMAILS هو المصدر الوحيد: الإضافة والإزالة بيسروا عند أول دخول
  await user.save();
  invalidateUser(email);
  await logLogin(user, req);

  const res = NextResponse.json({ ok: true, redirect: landingFor(user.role, next) });
  setSession(res, user);
  return res;
}
