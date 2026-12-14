import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getVerifiedUser, invalidateUser } from '@/lib/jwt';
import { sameOrigin } from '@/lib/origin';
import License from '@/models/License';
import Otp from '@/models/Otp';
import User from '@/models/User';

const body = z.object({ email: z.string().trim().toLowerCase().email().max(254) }).strict();
const json = (b, status = 200) => NextResponse.json(b, { status });

// حذف حساب (الأدمن بس): بيمسح المستخدم وتراخيصه وكود الـ OTP. سجلات التنزيل والدخول بتفضل كسجل مراجعة.
// الأدمن مايقدرش يمسح نفسه ولا أي أدمن. الجلسة بتبطل فورًا لأن الحساب مش موجود في الـ DB.
export async function DELETE(req) {
  if (!sameOrigin(req)) return json({ ok: false, error: 'طلب غير مسموح' }, 403);
  let admin;
  try {
    admin = await getVerifiedUser();
  } catch {
    return json({ ok: false, error: 'الخدمة مش متاحة دلوقتي' }, 503);
  }
  if (!admin || admin.role !== 'admin') return json({ ok: false, error: 'غير مسموح' }, 403);

  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ ok: false, error: 'بيانات غير صحيحة' }, 400);
  const { email } = p.data;
  if (email === admin.email) return json({ ok: false, error: 'مينفعش تحذف حسابك' }, 400);
  if (!(await connectDB())) return json({ ok: false, error: 'الخدمة مش متاحة دلوقتي' }, 503);

  const user = await User.findOne({ email }).select('role').lean();
  if (!user) return json({ ok: false, error: 'الحساب مش موجود' }, 404);
  if (user.role === 'admin') return json({ ok: false, error: 'مينفعش تحذف حساب أدمن' }, 400);

  await Promise.all([License.deleteMany({ userId: user._id }), Otp.deleteOne({ email }), User.deleteOne({ _id: user._id })]);
  invalidateUser(email);
  revalidateTag('admin-stats', { expire: 0 });
  return json({ ok: true });
}
