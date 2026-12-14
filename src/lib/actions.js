'use server';

import { updateTag, revalidateTag } from 'next/cache';
import { requireAdmin, invalidateUser } from './jwt';
import { connectDB } from './db';
import { issueLicenseSchema, parse } from './schemas';
import User from '@/models/User';
import License from '@/models/License';
import Release from '@/models/Release';
import Notification from '@/models/Notification';
import { notify } from './notify';

/**
 * تحديث فوري بالـ Tag عند حدوث طفرة / تعديل (Read-your-own-writes)
 */
export async function updateMarketingPlansAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('plans');
  return { ok: true, tag: 'plans', updated: true };
}

export async function updateStatsAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('stats');
  return { ok: true, tag: 'stats', updated: true };
}

export async function updateReleasesAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('releases');
  return { ok: true, tag: 'releases', updated: true };
}

export async function updateDocsAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('docs');
  return { ok: true, tag: 'docs', updated: true };
}

export async function updateFaqAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('faq');
  return { ok: true, tag: 'faq', updated: true };
}

export async function updatePlatformsAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('platforms');
  return { ok: true, tag: 'platforms', updated: true };
}

export async function updateSupportAction() {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  updateTag('support');
  return { ok: true, tag: 'support', updated: true };
}

export async function revalidateTagAction(tag) {
  await requireAdmin(); // الأدمن بس (JWT + role من الـ DB)
  if (typeof tag !== 'string' || !/^[a-z0-9-]{1,40}$/.test(tag)) return { ok: false, error: 'tag غير صحيح' };
  revalidateTag(tag, 'max');
  return { ok: true, tag, revalidated: true };
}

// الأدمن بيصدر ترخيص لمستخدم مؤكّد بعد ما يتأكد من تحويل فودافون كاش. بيظهر في صفحة حسابه فورًا.
export async function issueLicenseAction(_prev, formData) {
  const admin = await requireAdmin();
  const p = parse(issueLicenseSchema, Object.fromEntries(formData));
  if (!p.ok) return { ok: false, error: p.error };
  const { email, key, plan, maxDevices, expiresAt } = p.data;
  if (!(await connectDB())) return { ok: false, error: 'قاعدة البيانات مش متصلة' };

  const user = await User.findOne({ email, emailVerified: true }).lean();
  if (!user) return { ok: false, error: 'مفيش مستخدم مؤكّد بالإيميل ده' };
  try {
    await License.create({ userId: user._id, userEmail: user.email, key, plan, maxDevices, expiresAt: new Date(expiresAt), issuedBy: admin.email });
  } catch (e) {
    if (e?.code === 11000) return { ok: false, error: 'المفتاح ده متسجّل قبل كده' };
    throw e;
  }
  await User.updateOne({ _id: user._id }, { plan });
  await notify('license', `ترخيص جديد لـ ${user.name}`, `${user.email} · ${maxDevices} جهاز`, user.email);
  invalidateUser(user.email);
  revalidateTag('admin-stats', { expire: 0 });
  return { ok: true, done: `اتفعّل ترخيص ${plan} لـ ${user.email}` };
}

// سحب/إرجاع إصدار: الإصدار المسحوب مش بيتسلّم للمستخدمين ولا بيظهر للمحدّث.
export async function toggleReleaseAction(id) {
  await requireAdmin();
  if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) return { ok: false };
  if (!(await connectDB())) return { ok: false };
  const rel = await Release.findById(id);
  if (!rel) return { ok: false };
  rel.active = !rel.active;
  await rel.save();
  return { ok: true, active: rel.active };
}

export async function markNotificationsReadAction() {
  await requireAdmin();
  if (await connectDB()) await Notification.updateMany({ read: false }, { read: true });
  return { ok: true };
}
