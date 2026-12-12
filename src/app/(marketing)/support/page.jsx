import { cacheLife } from 'next/cache';
import PageHero from '@/components/ui/PageHero';
import Reveal from '@/components/motion/Reveal';
import DocsParticles from '@/components/docs/DocsParticles';
import SupportCards from '@/components/support/SupportCards';
import ContactForm from '@/components/support/ContactForm';
import { getSupport } from '@/lib/data';

export const metadata = {
  title: 'الدعم الفني وخدمة العملاء | Fox ERP',
  description: 'تواصل مع فريق الدعم الفني لبرنامج Fox ERP عبر المحادثة المباشرة، البريد الإلكتروني أو مركز المساعدة لحل أي استفسار سريعاً.',
  alternates: { canonical: '/support' },
};

export default async function SupportPage() {
  'use cache';
  cacheLife('days');
  const support = await getSupport();

  return (
    <>
      {/* 5) هيرو الصفحة مع جزيئات DocsParticles الخفيفة */}
      <PageHero
        eyebrow="الدعم"
        title="إحنا هنا عشان نساعدك"
        text="اختار الطريقة الأنسب ليك، وفريقنا بيرد بسرعة."
      >
        <DocsParticles />
      </PageHero>

      <section className="container-x grid gap-10 pb-28 pt-8 lg:grid-cols-[1fr_1.1fr]">
        {/* 1 و 4) كروت وسائل التواصل مع شارة متاح دلوقتي وسهم الـ CTA */}
        <Reveal delay={0.1}>
          <SupportCards items={support} />
        </Reveal>

        {/* 2 و 3) نموذج التواصل مع تفاعلات focus و shake والطي وبطاقة الشكر */}
        <Reveal delay={0.2}>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
