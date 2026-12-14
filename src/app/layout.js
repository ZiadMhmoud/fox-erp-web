import { Readex_Pro, Geist_Mono } from 'next/font/google';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const arabic = Readex_Pro({
  variable: '--font-arabic',
  subsets: ['arabic', 'latin'],
  // variable font (محور wght) بدل 4 ملفات أوزان منفصلة لكل subset
  display: 'swap',
});
// الـ mono بيُستخدم في الـ eyebrow والأرقام الصغيرة بس، فمش بنعمله preload
const mono = Geist_Mono({ variable: '--font-mono', subsets: ['latin'], display: 'swap', preload: false });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Fox ERP | نظام فواتير ونقاط بيع ومخزون يشتغل أوفلاين',
    template: '%s | Fox ERP',
  },
  description: 'نظام ERP ونقاط بيع سحابي لإدارة الفواتير والمخزون والتقارير المالية، يشتغل أوفلاين ويتزامن تلقائيًا بين فروعك. تجربة مجانية 30 يوم.',
  keywords: [
    // Navigational
    'Fox ERP', 'فوكس اي ار بي', 'برنامج فوكس', 'نظام Fox',
    // Commercial
    'أفضل برنامج كاشير ومخازن', 'برنامج نقاط بيع POS', 'برنامج كاشير للمطاعم والسوبرماركت', 'أسعار برامج ERP للشركات الصغيرة',
    // Transactional
    'تحميل برنامج كاشير', 'تنزيل برنامج فواتير للكمبيوتر', 'شراء نظام نقاط البيع', 'تجربة برنامج كاشير مجانا',
    // Informational
    'إدارة المخزون أوفلاين', 'الفاتورة الإلكترونية', 'جرد المخازن', 'حساب أرباح المبيعات'
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    siteName: 'Fox ERP',
    locale: 'ar_EG',
    type: 'website',
    url: SITE_URL,
    title: 'Fox ERP | نظام فواتير ونقاط بيع ومخزون يشتغل أوفلاين',
    description: 'نظام كاشير وفواتير ومخزون متكامل يشتغل أوفلاين ويتزامن تلقائياً بين فروعك. تجربة مجانية 30 يوم بدون بطاقة ائتمان.',
  },
};

// قبل أول paint: بيفعّل إخفاء عناصر الحركة (class js)، وتعيين الثيم. الفاتح هو الأساسي، والداكن بديل بيتحفظ باختيار المستخدم.
const BOOT = `(function(d){d.classList.add('js');var t;try{t=localStorage.getItem('fox-theme')}catch(e){}if(!t)t='light';d.dataset.theme=t;try{sessionStorage.setItem('fox-pre','1')}catch(e){}})(document.documentElement)`;

// Schema.org: Organization & WebSite (Navigational Intent & Brand Authority)
const organizationSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Fox ERP',
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      description: 'نظام ERP ونقاط بيع سحابي يدعم العمل بدون إنترنت مع مزامنة فورية.',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        availableLanguage: ['Arabic', 'English'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Fox ERP',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'ar',
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-screen bg-bg text-fg antialiased">{children}</body>
    </html>
  );
}
