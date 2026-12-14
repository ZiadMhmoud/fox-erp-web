import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getVerifiedUser } from '@/lib/jwt';
import Notification from '@/models/Notification';

// عدّاد الإشعارات غير المقروءة للجرس (الأدمن بس). بيتسأل كل 30 ثانية.
export async function GET() {
  let u = null;
  try {
    u = await getVerifiedUser();
  } catch {}
  if (!u || u.role !== 'admin') return NextResponse.json({ unread: 0 }, { status: 403 });
  const unread = (await connectDB()) ? await Notification.countDocuments({ read: false }) : 0;
  return NextResponse.json({ unread }, { headers: { 'Cache-Control': 'private, no-store' } });
}
