import { Suspense } from 'react';
import ActivityTable from '@/components/app/ActivityTable';
import { getAdminData } from '@/lib/data';
import { requireAdmin } from '@/lib/jwt';

export const metadata = { title: 'التنزيلات', robots: { index: false } };

async function AdminDownloads() {
  await requireAdmin();
  const { db } = await getAdminData();
  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">التنزيلات</h1>
      <ActivityTable title="مين نزّل ومتى (آخر 300)" rows={db?.downloads.recent ?? []} withPlatform filterable empty="لسه مفيش تنزيلات." />
    </div>
  );
}

export default function AdminDownloadsPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-muted">جاري التحميل...</p>}>
      <AdminDownloads />
    </Suspense>
  );
}
