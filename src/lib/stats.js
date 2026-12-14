import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectDB } from './db';
import User from '@/models/User';
import DownloadLog from '@/models/DownloadLog';
import LoginLog from '@/models/LoginLog';
import License from '@/models/License';

// إحصائيات لوحة الإدارة من MongoDB (كلها حقيقية). بترجّع null لو الـ DB مش متصلة.
// كاش 30 ثانية: الدالة ما بتقرأ cookies، فالتحقق من الأدمن (requireAdmin) لازم يحصل قبلها برّه. revalidateTag('admin-stats') بيمسحها فورًا.
export async function getAdminDbStats() {
  'use cache';
  cacheLife({ stale: 30, revalidate: 30, expire: 300 });
  cacheTag('admin-stats');
  if (!(await connectDB())) return null;
  const since7 = new Date(Date.now() - 7 * 864e5);
  const since14 = new Date(Date.now() - 14 * 864e5);
  const day = (field) => ({ $dateToString: { format: '%Y-%m-%d', date: field, timezone: 'Africa/Cairo' } });
  const [total, byPlatform, last7, recentDl, users, referrals, logins7, licenses, recentLogins, perUser, dlDaily, signDaily] = await Promise.all([
    DownloadLog.countDocuments(),
    DownloadLog.aggregate([{ $group: { _id: '$platform', n: { $sum: 1 } } }]),
    DownloadLog.countDocuments({ downloadedAt: mongoose.trusted({ $gte: since7 }) }),
    DownloadLog.find().sort({ downloadedAt: -1 }).limit(300).lean(),
    User.find({ emailVerified: true }).sort({ createdAt: -1 }).limit(500).lean(),
    User.aggregate([{ $match: { emailVerified: true } }, { $group: { _id: '$referral', n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    LoginLog.countDocuments({ at: mongoose.trusted({ $gte: since7 }) }),
    License.countDocuments(),
    LoginLog.find().sort({ at: -1 }).limit(25).lean(),
    DownloadLog.aggregate([{ $group: { _id: { e: '$userEmail', p: '$platform' }, n: { $sum: 1 }, last: { $max: '$downloadedAt' } } }]),
    DownloadLog.aggregate([{ $match: { downloadedAt: mongoose.trusted({ $gte: since14 }) } }, { $group: { _id: day('$downloadedAt'), n: { $sum: 1 } } }]),
    User.aggregate([{ $match: { emailVerified: true, createdAt: mongoose.trusted({ $gte: since14 }) } }, { $group: { _id: day('$createdAt'), n: { $sum: 1 } } }]),
  ]);
  const dl = {}; // لكل إيميل: عدد وآخر تنزيل لكل منصة
  perUser.forEach((x) => ((dl[x._id.e] ??= {})[x._id.p] = { n: x.n, last: x.last.toISOString() }));
  const fill = (rows) => {
    const m = Object.fromEntries(rows.map((x) => [x._id, x.n]));
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(Date.now() - (13 - i) * 864e5).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
      return { d, n: m[d] ?? 0 };
    });
  };
  const by = Object.fromEntries(byPlatform.map((p) => [p._id, p.n]));
  return {
    downloads: {
      total,
      windows: by.Windows ?? 0,
      linux: by.Linux ?? 0,
      last7,
      recent: recentDl.map((d) => ({ email: d.userEmail, name: d.userName, platform: d.platform, version: d.version, device: d.device, os: d.os, ip: d.ip, at: d.downloadedAt.toISOString() })),
    },
    logins: { last7: logins7, recent: recentLogins.map((l) => ({ email: l.userEmail, name: l.userName, device: l.device, os: l.os, at: l.at.toISOString() })) },
    licenses,
    referrals: referrals.map((r) => ({ label: r._id, n: r.n })),
    daily: { downloads: fill(dlDaily), signups: fill(signDaily) },
    users: users.map((u) => ({ name: u.name, email: u.email, plan: u.plan, status: u.status, role: u.role, referral: u.referral, date: u.createdAt.toISOString().slice(0, 10), createdAt: u.createdAt.toISOString(), lastLoginAt: u.lastLoginAt?.toISOString() ?? null, dl: dl[u.email] ?? {} })),
  };
}
