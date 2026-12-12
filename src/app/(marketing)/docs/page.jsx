import { cacheLife } from 'next/cache';
import PageHero from '@/components/ui/PageHero';
import Reveal from '@/components/motion/Reveal';
import SplitHeading from '@/components/motion/SplitHeading';
import Icon from '@/components/ui/Icon';
import DocsNav from '@/components/docs/DocsNav';
import StepsCard from '@/components/docs/StepsCard';
import SectorArt from '@/components/docs/SectorArt';
import DocsTrail from '@/components/docs/DocsTrail';
import DocsParticles from '@/components/docs/DocsParticles';
import { getDocs } from '@/lib/data';

export const metadata = {
  title: 'شروحات ودليل استخدام برنامج كاشير ومخزون Fox ERP لمختلف الأنشطة',
  description: 'دليل شامل لإعداد واستخدام Fox ERP: السوبرماركت، المطاعم، محلات التجزئة، ورش السيارات ومراكز الصيانة. خطوات عملية وفواتير بمصطلحات نشاطك.',
  alternates: { canonical: '/docs' },
};

// الكلمات اللاتينية جوا الفقرة العربية بتتعزل عشان الأقواس والترتيب ما يتلخبطوش
const LATIN = /([A-Za-z][A-Za-z0-9.°/]*(?: [A-Za-z][A-Za-z0-9.°/]*)*)/;
const Mixed = ({ text }) =>
  text.split(LATIN).map((s, i) => (i % 2 ? <bdi key={i} dir="ltr">{s}</bdi> : s));

export default async function DocsPage() {
  'use cache';
  cacheLife('days');
  const docs = await getDocs();

  return (
    <>
      <PageHero
        eyebrow="التوثيق"
        title="شغلك من أوله لآخره، خطوة بخطوة"
        text="لكل نشاط خطواته وفواتيره بمصطلحاته: ورشة، كافيه، صالون أو مكتب محاماة. اختار نشاطك وشوف الشغل ماشي إزاي."
      >
        <DocsParticles />
        <Reveal stagger={0.05} delay={0.35} className="-mx-1 mt-10 flex gap-2 overflow-x-auto px-1 pb-2 lg:flex-wrap lg:overflow-visible">
          {docs.map((d) => (
            <a
              key={d.id}
              href={`#${d.id}`}
              className="chip shrink-0 gap-2 whitespace-nowrap transition-colors hover:border-accent hover:text-accent"
            >
              {d.icon && <Icon name={d.icon} size={16} />}
              {d.short}
            </a>
          ))}
        </Reveal>
      </PageHero>

      <div className="container-x grid gap-12 pb-28 pt-8 lg:grid-cols-[260px_1fr]">
        {/* الفهرس الجانبي مع Scroll-spy وشريط تقدّم القراءة */}
        <aside className="hidden lg:block">
          <DocsNav items={docs} />
        </aside>

        {/* كل قطاع مشهد: وجع وحل على جنب، وتيرمنال بأوامره على الجنب التاني */}
        <div data-docs-content className="relative space-y-24">
          <DocsTrail />
          {docs.map((d, i) => (
            <section key={d.id} id={d.id} className="relative scroll-mt-28 border-t border-line pt-14 first:border-t-0 first:pt-0">
              <div className="relative grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <div>
                  <Reveal className="flex flex-wrap items-center gap-3">
                    <span dir="ltr" className="font-mono text-[13px] font-semibold text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {d.icon && (
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                        <Icon name={d.icon} size={22} />
                      </span>
                    )}
                    {d.badge && (
                      <span className="chip !py-0.5 !text-[12px] border-accent-2/30 text-accent-2">{d.badge}</span>
                    )}
                  </Reveal>

                  <SplitHeading by="words" className="mt-4 text-[28px] font-bold leading-tight sm:text-[36px]">
                    {d.title}
                  </SplitHeading>

                  <div className="mt-6 space-y-5">
                    {d.pain && (
                      <Reveal className="border-s-2 border-accent ps-4">
                        <span className="mb-1 block font-mono text-[11px] uppercase tracking-[.14em] text-accent">الوجع</span>
                        <SplitHeading as="p" by="lines" className="text-[18px] font-medium leading-8 text-fg">
                          {d.pain}
                        </SplitHeading>
                      </Reveal>
                    )}
                    <div>
                      <Reveal as="span" delay={0.1} className="mb-1 block font-mono text-[11px] uppercase tracking-[.14em] text-accent-2">الحل</Reveal>
                      <SplitHeading as="p" by="lines" delay={0.15} className="text-[16px] leading-8 text-muted">
                        <Mixed text={d.text} />
                      </SplitHeading>
                    </div>
                  </div>

                  {d.icon && <SectorArt name={d.icon} className="mt-8 hidden xl:block" />}
                </div>

                {d.steps && (
                  <StepsCard
                    steps={d.steps}
                    out={d.out}
                    title={d.short}
                    device={i % 2 ? 'linux' : 'mac'}
                    className="self-start xl:sticky xl:top-28"
                  />
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
