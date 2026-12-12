import Link from 'next/link';
import RedirectHome from '@/components/ui/RedirectHome';

export const metadata = { title: 'هذه الصفحة غير متواجدة', robots: { index: false } };

// بتظهر لأي صفحة مش موجودة أو مش مسموحة للمستخدم (زي /admin لغير الأدمن)، وبترجّع للرئيسية بعد 5 ثواني.
export default function NotFound() {
  return (
    <main className="container-x grid min-h-screen place-items-center text-center">
      <div>
        <p className="font-mono text-[14px] tracking-[0.2em] text-accent" dir="ltr">404</p>
        <h1 className="mt-4 text-[clamp(32px,6vw,64px)] font-bold leading-tight">هذه الصفحة غير متواجدة</h1>
        <RedirectHome seconds={5} />
        <Link href="/" className="btn btn-primary mt-8">الرئيسية الآن</Link>
      </div>
    </main>
  );
}
