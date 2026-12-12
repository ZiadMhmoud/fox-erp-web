import { Suspense } from 'react';
import ActivityTable from '@/components/app/ActivityTable';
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

  const { downloads, logins, licenses, users, referrals } = db;
  const kpis = [
    ['المستخدمون المؤكّدون', users.length],
    ['إجمالي التنزيلات', downloads.total, `Windows ${downloads.windows} · Linux ${downloads.linux}`],
    ['تنزيلات آخر 7 أيام', downloads.last7],
    ['دخول آخر 7 أيام', logins.last7],
    ['تراخيص مصدرة', licenses],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">نظرة عامة</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map(([label, n, note]) => (
          <div key={label} className="card p-5">
            <p className="text-[13px] text-muted">{label}</p>
            <p className="mt-1 text-[30px] font-bold leading-tight">{n.toLocaleString('en-US')}</p>
            {note && <p className="mt-1 text-[12px] text-faint" dir="ltr">{note}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ActivityTable title="مين نزّل التطبيق" rows={downloads.recent} withPlatform empty="لسه مفيش تنزيلات." />
        <ActivityTable title="مين سجّل دخول" rows={logins.recent} empty="لسه مفيش تسجيلات دخول." />
      </div>

      <section className="card p-6">
        <h2 className="text-[16px] font-semibold">من أين عرفوا Fox؟</h2>
        {referrals.length ? (
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {referrals.map((r) => (
              <li key={r.label} className="flex justify-between text-[14px]"><span>{r.label}</span><span className="font-mono text-muted">{r.n}</span></li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[14px] text-muted">لسه مفيش مسجّلين.</p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-[16px] font-semibold">أحدث المستخدمين</h2>
        <UsersTable users={users.slice(0, 5)} />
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
