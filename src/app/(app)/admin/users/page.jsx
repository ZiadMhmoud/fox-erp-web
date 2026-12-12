import { Suspense } from 'react';
import UsersTable from '@/components/app/UsersTable';
import IssueLicenseForm from '@/components/app/IssueLicenseForm';
import { getAdminData } from '@/lib/data';
import { requireAdmin } from '@/lib/jwt';

export const metadata = { title: 'المستخدمون', robots: { index: false } };

async function AdminUsers() {
  await requireAdmin();
  const { users } = await getAdminData();

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">المستخدمون</h1>
      <IssueLicenseForm emails={users.map((u) => u.email)} />
      <UsersTable users={users} searchable />
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<p className="text-[14px] text-muted">جاري التحميل...</p>}>
      <AdminUsers />
    </Suspense>
  );
}
