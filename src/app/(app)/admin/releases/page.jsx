import { Suspense } from 'react';
import ReleaseManager from '@/components/app/ReleaseManager';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/jwt';
import Release from '@/models/Release';

export const metadata = { title: 'التطبيق والتحديثات', robots: { index: false } };

async function Releases() {
  await requireAdmin();
  const rows = (await connectDB()) ? await Release.find({ platform: 'Windows' }).sort({ createdAt: -1 }).lean() : [];
  const releases = rows.map((r) => ({ id: String(r._id), version: r.version, size: r.size, notes: r.notes, mandatory: r.mandatory, active: r.active, createdAt: r.createdAt.toISOString() }));
  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">التطبيق والتحديثات</h1>
      <ReleaseManager releases={releases} />
    </div>
  );
}

export default function AdminReleasesPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-muted">جاري التحميل...</p>}>
      <Releases />
    </Suspense>
  );
}
