import { NextResponse } from 'next/server';
import { getVerifiedUser } from '@/lib/jwt';

// حالة الدخول للهيدر (الصفحات التسويقية بتتكاش، فالحالة بتتجاب من هنا بعد التحميل). بنرجّع الاسم والدور بس، ومفيش كاش.
export async function GET() {
  let u = null;
  try {
    u = await getVerifiedUser();
  } catch {} // DB واقعة = زائر عادي
  return NextResponse.json(
    { user: u ? { name: u.name, role: u.role } : null },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
