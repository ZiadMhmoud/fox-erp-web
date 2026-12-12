import AppShell from '@/components/app/AppShell';

export const metadata = { title: 'لوحة الإدارة', robots: { index: false } };

const NAV = [
  { href: '/admin', label: 'نظرة عامة', icon: 'chart' },
  { href: '/admin/users', label: 'المستخدمون', icon: 'users' },
];

// الحماية في الصفحات نفسها (requireAdmin): غير الأدمن بيشوف صفحة غير متواجدة.
export default function AdminLayout({ children }) {
  return (
    <AppShell nav={NAV} badge="الإدارة">
      {children}
    </AppShell>
  );
}
