import 'server-only';
import Notification from '@/models/Notification';

// إشعار للأدمن. فشله ما بيعطّلش العملية الأصلية (تسجيل/تنزيل).
export async function notify(type, title, body = '', userEmail = '') {
  try {
    await Notification.create({ type, title, body, userEmail });
  } catch (e) {
    console.error('[notify]', e.message);
  }
}
