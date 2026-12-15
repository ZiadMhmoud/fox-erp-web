import 'server-only';
import { revalidateTag } from 'next/cache';
import { deviceInfo } from './device';
import { clientIp } from './rate';
import LoginLog from '@/models/LoginLog';
import { notify } from './notify';

// بيسجّل دخول ناجح. فشل التسجيل ما بيمنعش الدخول (بيتسجّل في الـ log بس).
export async function logLogin(user, req) {
  try {
    await LoginLog.create({
      userId: user._id,
      userEmail: user.email,
      userName: user.name,
      ...deviceInfo(req.headers),
      ip: clientIp(req),
      userAgent: (req.headers.get('user-agent') || '').slice(0, 300),
    });
    revalidateTag('admin-stats', { expire: 0 });
    if (user.role !== 'admin') await notify('login', `تسجيل دخول: ${user.name}`, user.email, user.email);
  } catch (e) {
    console.error('[activity] فشل تسجيل الدخول:', e.message);
  }
}
