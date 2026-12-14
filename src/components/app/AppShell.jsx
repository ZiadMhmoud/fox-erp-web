'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import Icon from '@/components/ui/Icon';
import ThemeToggle from '@/components/ui/ThemeToggle';
import NavButtons from '@/components/ui/NavButtons';

// غلاف Profile/Admin: sidebar على الديسكتوب وشريط تنقل أفقي على الموبايل. بدون SmoothScroll وبدون parallax.
export default function AppShell({ nav, badge, user, logoHref = '/', children }) {
  const path = usePathname();
  const signOut = async () => {
    await fetch('/api/auth/sign-out', { method: 'POST' }).catch(() => {});
    window.location.href = '/sign-in';
  };
  const isOn = (href) => (href === nav[0].href ? path === href : path.startsWith(href));

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-bg-2 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-e">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-6">
          <Link href={logoHref} aria-label={logoHref === '/' ? 'الموقع الرئيسي' : 'لوحة الإدارة'}><Logo /></Link>
          <span className="flex items-center gap-3 lg:mt-4">
            <span className="chip">{badge}</span>
            <ThemeToggle />
          </span>
        </div>
        <NavButtons home={nav[0].href} />
        {user}
        <nav aria-label="قائمة الحساب" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-4">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isOn(n.href) ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors ${isOn(n.href) ? 'bg-accent/15 text-accent-2' : 'text-muted hover:bg-fg/5 hover:text-fg'}`}
            >
              <Icon name={n.icon} size={18} />
              {n.label}
            </Link>
          ))}
          <button type="button" onClick={signOut} className="mt-auto flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-muted hover:bg-fg/5 hover:text-fg lg:absolute lg:bottom-5 lg:w-[218px]">
            <Icon name="logout" size={18} /> تسجيل الخروج
          </button>
        </nav>
      </aside>
      <main className="min-w-0 px-5 py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
