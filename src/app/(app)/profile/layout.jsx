import { Suspense } from 'react';
import AppShell from '@/components/app/AppShell';
import SidebarUser, { SidebarUserSkeleton } from '@/components/app/SidebarUser';

export const metadata = { title: 'حسابي', robots: { index: false } };

const NAV = [
  { href: '/profile', label: 'حسابي', icon: 'home' },
  { href: '/download', label: 'التحميل', icon: 'download' },
  { href: '/support', label: 'الدعم', icon: 'chat' },
];

export default function ProfileLayout({ children }) {
  return (
    <AppShell nav={NAV} badge="حسابي" user={<Suspense fallback={<SidebarUserSkeleton />}><SidebarUser /></Suspense>}>
      {children}
    </AppShell>
  );
}
