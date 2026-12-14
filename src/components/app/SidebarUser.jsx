import { getVerifiedUser } from '@/lib/jwt';
import Icon from '@/components/ui/Icon';

// بطاقة المستخدم أعلى الـ sidebar: أفاتار بحرف الاسم الأول + الاسم والإيميل + دور الحساب. Server Component (بيقرا الجلسة والـ DB).
export default async function SidebarUser() {
  let u = null;
  try {
    u = await getVerifiedUser();
  } catch {} // الصفحة نفسها بتعرض خطأ الـ DB، البطاقة بس بتختفي
  if (!u) return null;
  const admin = u.role === 'admin';
  const initial = [...u.name.trim()][0] ?? '?';

  return (
    <div className="mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 lg:mx-4">
      <span aria-hidden="true" className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-[18px] font-bold text-on-accent">
        {initial}
        {admin && (
          <span className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full border-2 border-surface bg-fg text-bg">
            <Icon name="shield" size={11} />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[14px] font-semibold">{u.name}</span>
        <span className="block truncate text-[12px] text-muted" dir="ltr">{u.email}</span>
        <span className="mt-0.5 block text-[11px] font-medium text-accent-2">{admin ? 'مدير النظام' : 'حساب عميل'}</span>
      </span>
    </div>
  );
}

export function SidebarUserSkeleton() {
  return (
    <div className="mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 lg:mx-4">
      <span className="skel h-11 w-11 rounded-full" />
      <span className="flex-1 space-y-2"><span className="skel block h-3 w-24 rounded" /><span className="skel block h-3 w-32 rounded" /></span>
    </div>
  );
}
