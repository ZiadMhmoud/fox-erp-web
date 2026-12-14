import { cacheLife } from 'next/cache';
import { SITE_URL } from '@/lib/site';
import PageHero from '@/components/ui/PageHero';
import Reveal from '@/components/motion/Reveal';
import SplitHeading from '@/components/motion/SplitHeading';
import PricingTable from '@/components/pricing/PricingTable';
import FaqAccordion from '@/components/landing/FaqAccordion';
import { getFaq, getPlans } from '@/lib/data';

export const metadata = {
  title: 'سعر اشتراك برنامج كاشير ومخزون Fox ERP | اشتراك شهري وسنوي',
  description: 'تعرف على سعر اشتراك Fox ERP بالجنيه المصري لكل جهاز كاشير: شهري أو سنوي أو مدى الحياة. تجربة مجانية 30 يوم، بدون بطاقة ائتمان.',
  alternates: { canonical: '/pricing' },
};

export default async function PricingPage() {
  'use cache';
  cacheLife('days');
  const [plans, faq] = await Promise.all([getPlans(), getFaq()]);

  const pricingSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: 'Fox ERP Software',
        description: 'نظام إدارة نقاط البيع والمخزون والفواتير للأنشطة التجارية.',
        brand: { '@type': 'Brand', name: 'Fox ERP' },
        offers: plans.map((plan) => ({
          '@type': 'Offer',
          name: `${plan.name} (${plan.desc})`,
          price: plan.month,
          priceCurrency: 'EGP',
          priceValidUntil: '2027-12-31',
          availability: 'https://schema.org/InStock',
          url: `${SITE_URL}/pricing`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema).replace(/</g, "\\u003c") }}
      />
      <PageHero eyebrow="الأسعار" title="اشتراك واحد بسيط بالجنيه" text="اختار دورة الدفع اللي تناسبك: شهري، سنوي، أو مدى الحياة.">
        <PricingTable plans={plans} />
      </PageHero>
      <section className="container-x pb-24 pt-16">
        <div className="mx-auto max-w-3xl">
          <Reveal as="span" className="eyebrow" dir="ltr">/ FAQ · PRICING</Reveal>
          <SplitHeading by="words" className="mb-8 mt-2 text-[28px] font-bold sm:text-[36px]">
            أسئلة عن الأسعار
          </SplitHeading>
          <Reveal>
            <FaqAccordion items={faq} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
