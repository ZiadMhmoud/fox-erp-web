import { cacheLife, cacheTag } from 'next/cache';
import {
  PLANS,
  RELEASES,
  DOCS,
  FAQ,
  PLATFORMS,
  SUPPORT,
} from './content';
import { getAdminDbStats } from './stats';
import { connectDB } from './db';
import License from '@/models/License';

// ══════════════════════════════════════════════════════════
// 1. دوال البيانات التسويقية المشتركة: تعتمد "use cache"
// تتكاش بقوة مع تحديد cacheLife و cacheTag واضح لكل تصنيف
// ══════════════════════════════════════════════════════════

export async function getPlans() {
  'use cache';
  cacheLife('days');
  cacheTag('plans');
  return PLANS;
}

export async function getReleases() {
  'use cache';
  cacheLife('weeks');
  cacheTag('releases');
  return RELEASES;
}

export async function getDocs() {
  'use cache';
  cacheLife('days');
  cacheTag('docs');
  return DOCS;
}

export async function getFaq() {
  'use cache';
  cacheLife('days');
  cacheTag('faq');
  return FAQ;
}

export async function getPlatforms() {
  'use cache';
  cacheLife('days');
  cacheTag('platforms');
  return PLATFORMS;
}

export async function getSupport() {
  'use cache';
  cacheLife('days');
  cacheTag('support');
  return SUPPORT;
}

// ══════════════════════════════════════════════════════════
// 2. دوال البيانات الحساسة والديناميكية (Admin / Profile)
// ممنوع وضع "use cache" هنا؛ تقرأ عند الطلب فقط لكل مستخدم
// ══════════════════════════════════════════════════════════

export async function getAdminData() {
  // بيانات حية من MongoDB فقط (db=null لو مش متصلة). مفيش أرقام ولا مستخدمين وهميين.
  const db = await getAdminDbStats();
  return { users: db?.users ?? [], db };
}

export async function getUserProfileData(me) {
  // بيانات المستخدم الشخصية (Strictly per-user runtime). التراخيص بتتجاب بـ userId من الـ JWT المتحقق منه، فمستخدم مايشوفش ترخيص غيره.
  const user = { name: me.name, email: me.email, plan: me.plan ?? 'Trial', status: me.status ?? 'نشط' };
  let licenses = [];
  if (await connectDB()) {
    const rows = await License.find({ userId: me.id }).sort({ createdAt: -1 }).lean();
    licenses = rows.map((l) => ({ key: l.key, plan: l.plan, maxDevices: l.maxDevices, exp: l.expiresAt.toISOString().slice(0, 10) }));
  }
  return { user, licenses, recentReleases: RELEASES.slice(0, 3) };
}
