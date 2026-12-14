import { Suspense } from 'react';
import Link from 'next/link';
import ActivityTable from '@/components/app/ActivityTable';
import MiniBars from '@/components/app/MiniBars';
import ReferralTable from '@/components/app/ReferralTable';
import UsersTable from '@/components/app/UsersTable';
import { getAdminData } from '@/lib/data';
import { requireAdmin } from '@/lib/jwt';

export const metadata = { title: 'لوحة الإدارة', robots: { index: false } };

// بيانات حقيقية من MongoDB فقط، من غير أي حركة.
async function AdminOverview() {
  await requireAdmin(); // غير الأدمن بيشوف صفحة "غير متواجدة"
  const { db } = await getAdminData();

  if (!db) {
    return (
      <div className="space-y-6">
        <h1 className="text-[26px] font-bold">نظرة عامة</h1>
        <p className="card p-6 text-[14px] text-muted">قاعدة البيانات مش متصلة، فمفيش بيانات دلوقتي.</p>
      </div>
    );
  }

  const { downloads, logins, licenses, users, referrals, daily } = db;
  const some = (p) => users.filter((u) => u.dl[p]).length;
  const kpis = [
    ['المستخدمون المؤكّدون', users.length, `${users.filter((u) => !u.dl.Windows && !u.dl.Linux).length} لسه منزّلوش`],
    ['إجمالي التنزيلات', downloads.total, `Windows ${downloads.windows} · Linux ${downloads.linux}`],
    ['نزّلوا Windows / Linux', `${some('Windows')} / ${some('Linux')}`, 'عدد المستخدمين مش التنزيلات'],
    ['تنزيلات آخر 7 أيام', downloads.last7],
    ['دخول آخر 7 أيام', logins.last7],
    ['تراخيص مصدرة', licenses],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">نظرة عامة</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map(([label, n, note]) => (
          <div key={label} className="card p-5">
            <p className="text-[13px] text-muted">{label}</p>
            <p className="mt-1 text-[30px] font-bold leading-tight" dir="ltr">{typeof n === 'number' ? n.toLocaleString('en-US') : n}</p>
            {note && <p className="mt-1 text-[12px] text-faint">{note}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MiniBars title="تسجيلات جديدة" rows={daily.signups} />
        <MiniBars title="التنزيلات" rows={daily.downloads} />
      </div>

      <ActivityTable title="آخر التنزيلات" rows={downloads.recent} withPlatform filterable limit={10} empty="لسه مفيش تنزيلات." />
      <p className="-mt-3 text-[13px]"><Link href="/admin/downloads" className="text-accent-2 hover:underline">كل التنزيلات ←</Link></p>

      <ActivityTable title="آخر تسجيلات الدخول" rows={logins.recent} limit={10} empty="لسه مفيش تسجيلات دخول." />

      <ReferralTable rows={referrals} users={users} />

      <section>
        <h2 className="mb-4 text-[16px] font-semibold">أحدث المستخدمين</h2>
        <UsersTable users={users.slice(0, 6)} />
        <p className="mt-3 text-[13px]"><Link href="/admin/users" className="text-accent-2 hover:underline">كل المستخدمين ←</Link></p>
      </section>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-muted">جاري التحميل...</p>}>
      <AdminOverview />
    </Suspense>
  );
}
