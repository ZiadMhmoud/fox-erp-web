import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/origin';
import { clearAuth, getAuthUser, invalidateUser } from '@/lib/jwt';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

// الخروج بيمسح الكوكي وكمان بيزوّد tokenVersion في الـ DB: أي نسخة من التوكن اتسرقت أو اتحفظت بتتبطّل فورًا (مش بس بتنتهي بعد 8 ساعات).
// shortcut: الخروج من جهاز بيطلّع باقي أجهزة نفس الحساب. لو عايز جلسة لكل جهاز خزّن jti لكل جلسة في الـ DB.
export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'طلب غير مسموح' }, { status: 403 });
  const me = await getAuthUser();
  if (me && (await connectDB())) {
    await User.updateOne({ email: me.email }, { $inc: { tokenVersion: 1 } }).catch(() => {});
    invalidateUser(me.email);
  }
  const res = NextResponse.json({ ok: true });
  clearAuth(res);
  return res;
}
