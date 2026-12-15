import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';
import PageHero from '@/components/ui/PageHero';
import Reveal from '@/components/motion/Reveal';
import PlatformCards from '@/components/download/PlatformCards';
import DownloadSteps from '@/components/download/DownloadSteps';
import { getPlatforms } from '@/lib/data';

export const metadata = {
  title: 'تحميل برنامج كاشير ومخازن للكمبيوتر | تنزيل Fox ERP لويندوز ولينكس',
  description: 'حمّل النسخة الأحدث من برنامج كاشير وفواتير ومخازن Fox ERP مجاناً للكمبيوتر. تثبيت في أقل من دقيقة، تشغيل أوفلاين وتحديثات تلقائية.',
  alternates: { canonical: '/download' },
};

export default async function DownloadPage() {
  'use cache';
  cacheLife('days');
  const platforms = await getPlatforms();

  const downloadSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Fox ERP',
    softwareVersion: '1.0.11',
    operatingSystem: 'Windows 10, Windows 11, Ubuntu 20.04+, Linux',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Point of Sale, Inventory Management, Billing',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EGP',
      description: 'تجربة مجانية لمدة 30 يوماً بدون بطاقة ائتمان',
    },
    downloadUrl: `${SITE_URL}/download`,
    releaseNotes: `${SITE_URL}/release-notes`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(downloadSchema).replace(/</g, "\\u003c") }}
      />
      <PageHero eyebrow="التحميل" title="حمّل Fox لجهازك" text="الإصدار 1.0.11 المستقر. تثبيت في أقل من دقيقة وتحديثات تلقائية." />
      <section className="container-x pb-24">
        <PlatformCards platforms={platforms} />
        <Reveal as="p" className="mt-10 text-center text-[13px] text-faint">
          بتحتاج مفتاح ترخيص للتفعيل. <Link href="/pricing" className="text-accent-2 hover:underline">شوف الخطط</Link>
        </Reveal>
      </section>
      <DownloadSteps />
    </>
  );
}
