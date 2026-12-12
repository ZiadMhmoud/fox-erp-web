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
  const [total, byPlatform, last7, recentDl, users, referrals, logins7, licenses, recentLogins] = await Promise.all([
    DownloadLog.countDocuments(),
    DownloadLog.aggregate([{ $group: { _id: '$platform', n: { $sum: 1 } } }]),
    DownloadLog.countDocuments({ downloadedAt: mongoose.trusted({ $gte: since7 }) }),
    DownloadLog.find().sort({ downloadedAt: -1 }).limit(25).lean(),
    User.find({ emailVerified: true }).sort({ createdAt: -1 }).limit(200).lean(),
    User.aggregate([{ $match: { emailVerified: true } }, { $group: { _id: '$referral', n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    LoginLog.countDocuments({ at: mongoose.trusted({ $gte: since7 }) }),
    License.countDocuments(),
    LoginLog.find().sort({ at: -1 }).limit(25).lean(),
  ]);
  const by = Object.fromEntries(byPlatform.map((p) => [p._id, p.n]));
  return {
    downloads: {
      total,
      windows: by.Windows ?? 0,
      linux: by.Linux ?? 0,
      last7,
      recent: recentDl.map((d) => ({ email: d.userEmail, name: d.userName, platform: d.platform, device: d.device, os: d.os, at: d.downloadedAt.toISOString() })),
    },
    logins: { last7: logins7, recent: recentLogins.map((l) => ({ email: l.userEmail, name: l.userName, device: l.device, os: l.os, at: l.at.toISOString() })) },
    licenses,
    referrals: referrals.map((r) => ({ label: r._id, n: r.n })),
    users: users.map((u) => ({ name: u.name, email: u.email, plan: u.plan, status: u.status, date: u.createdAt.toISOString().slice(0, 10) })),
  };
}
