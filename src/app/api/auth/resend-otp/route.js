import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { connectDB } from '@/lib/db';
import { getPending } from '@/lib/jwt';
import { issueOtp, dropOtp } from '@/lib/otp';
import { sendOtpEmail } from '@/lib/mail';
import { rateLimit, clientIp } from '@/lib/rate';
import User from '@/models/User';

const fail = (error, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

// إعادة إرسال الكود: 30 ثانية بين كل إرسال والتاني (بيتفرض على السيرفر، مش بس في العدّاد).
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  const pending = await getPending();
  if (!pending) return fail('انتهت الجلسة، ابدأ من تاني', 401, { restart: true });

  const rl = rateLimit(`resend:${pending.email}:${clientIp(req)}`, 6, 60 * 60 * 1000);
  if (!rl.ok) return fail('طلبات كتير، حاول بعد شوية', 429, { retryAfter: rl.retryAfter });

  if (!(await connectDB())) return fail('الخدمة مش متاحة دلوقتي، حاول بعد شوية', 503);

  const user = await User.findOne({ email: pending.email, emailVerified: false });
  if (!user) return fail('الحساب مش موجود أو متأكد بالفعل', 404);

  const otp = await issueOtp(pending.email);
  if (!otp.ok) return fail('استنى شوية قبل ما تطلب كود جديد', 429, { retryAfter: otp.retryAfter });

  try {
    await sendOtpEmail(pending.email, user.name, otp.code);
  } catch (e) {
    console.error('[mail] فشل إرسال الكود:', e.code, e.responseCode, e.message);
    await dropOtp(pending.email);
    return fail('ما قدرناش نبعت الكود على الإيميل. حاول تاني.', 502);
  }
  return NextResponse.json({ ok: true, retryAfter: otp.retryAfter });
}
