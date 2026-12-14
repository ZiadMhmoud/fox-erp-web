import { Suspense } from 'react';
import AppShell from '@/components/app/AppShell';
import NotifBell from '@/components/app/NotifBell';
import SidebarUser, { SidebarUserSkeleton } from '@/components/app/SidebarUser';

export const metadata = { title: 'لوحة الإدارة', robots: { index: false } };

const NAV = [
  { href: '/admin', label: 'نظرة عامة', icon: 'chart' },
  { href: '/admin/users', label: 'المستخدمون', icon: 'users' },
  { href: '/admin/downloads', label: 'التنزيلات', icon: 'download' },
  { href: '/admin/releases', label: 'التطبيق والتحديثات', icon: 'windows' },
];

// الحماية في الصفحات نفسها (requireAdmin): غير الأدمن بيشوف صفحة غير متواجدة. الجرس بيسأل /api/admin/notifications (أدمن بس).
export default function AdminLayout({ children }) {
  return (
    <AppShell
      nav={NAV}
      badge="الإدارة"
      logoHref="/admin"
      user={
        <>
          <Suspense fallback={<SidebarUserSkeleton />}><SidebarUser /></Suspense>
          <NotifBell />
        </>
      }
    >
      {children}
    </AppShell>
  );
}
