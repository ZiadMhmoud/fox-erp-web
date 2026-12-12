import Link from 'next/link';
import FooterWordmark from './landing/FooterWordmark';
import Icon from './ui/Icon';

const LINKS = [['المميزات', '/#showcase'], ['الأسعار', '/pricing'], ['التحميل', '/download'], ['الإصدارات', '/release-notes'], ['التوثيق', '/docs'], ['الدعم', '/support'], ['الخصوصية', '/privacy'], ['الشروط', '/terms']];

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg">
      <div className="container-x grid gap-10 pb-6 pt-16 md:grid-cols-[1.3fr_1fr]">
        <p className="max-w-md text-[18px] leading-9 text-muted">نظام سحابي لإدارة الفواتير والمخزون والتقارير، مصمم للشركات الطموحة في العالم العربي.</p>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="link-hover text-[15px] text-fg hover:text-accent">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <FooterWordmark />
      <div className="container-x flex items-center justify-between pb-6 pt-2 font-mono text-[12px] text-faint" dir="ltr">
        <span>© 2026 FOX ERP</span>
        <Link href="/sign-in" className="link-hover hover:text-fg">SIGN IN <Icon name="arrow" size={14} className="rotate-180" /></Link>
      </div>
    </footer>
  );
}
