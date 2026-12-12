import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import WhatsAppFab from '@/components/WhatsAppFab';
import MotionProviders from '@/components/motion/MotionProviders';

// غلاف الصفحات التسويقية (Server Component بالكامل)
// الأدوات التفاعلية (Lenis, Cursor, ScrollProgress) محصورة في MotionProviders ومحمّلة ديناميكيًا
export default function MarketingLayout({ children }) {
  return (
    <>
      <MotionProviders />
      <SiteHeader />
      <main className="min-h-screen">{children}</main>
      <SiteFooter />
      <WhatsAppFab />
    </>
  );
}
