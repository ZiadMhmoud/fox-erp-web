import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { SITE_URL } from '@/lib/site';
import { getPlatforms, getFaq } from '@/lib/data';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/motion/Reveal';
import SplitHeading from '@/components/motion/SplitHeading';
import ScrubText from '@/components/motion/ScrubText';
import Marquee from '@/components/motion/Marquee';
import Magnetic from '@/components/motion/Magnetic';
import Preloader from '@/components/motion/Preloader';
import HeroScene from '@/components/landing/HeroScene';
import Showcase from '@/components/landing/Showcase';
import OfflineStory from '@/components/landing/OfflineStory';
import FaqAccordion from '@/components/landing/FaqAccordion';

export const metadata = {
  title: 'برنامج كاشير ومخزون وفواتير أوفلاين | Fox ERP',
  description: 'نظام فواتير ومخزون ونقاط بيع يشتغل بدون إنترنت ويتزامن تلقائياً بين فروعك. تجربة مجانية 30 يوماً بدون بطاقة.',
  alternates: { canonical: '/' },
};

const PILLS = [
  { t: 'فواتير', c: 'top-[22%] end-[8%]', d: 50 },
  { t: 'مخزون', c: 'top-[38%] start-[6%]', d: -40 },
  { t: 'أوفلاين', c: 'top-[62%] end-[22%]', d: 70 },
  { t: 'تقارير', c: 'top-[18%] start-[28%]', d: -60 },
];
const WORDS = ['فواتير', 'مخزون', 'تقارير', 'أوفلاين', 'مزامنة', 'صلاحيات'];

const Band = ({ outline }) => (
  <span className="flex shrink-0 items-center">
    {[0, 1].flatMap(() => WORDS).map((w, i) => (
      <span key={i} className="flex items-center">
        <span className={`px-8 text-[clamp(48px,8vw,120px)] font-bold leading-none ${outline ? 'text-transparent [-webkit-text-stroke:1px_var(--line-2)]' : ''}`}>{w}</span>
        <span className="h-3 w-3 rotate-45 bg-accent" />
      </span>
    ))}
  </span>
);

export default async function HomePage() {
  'use cache';
  cacheLife('hours');
  const [platforms, faq] = await Promise.all([
    getPlatforms(),
    getFaq(),
  ]);

  const homeSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Fox ERP',
        operatingSystem: 'Windows 10, Windows 11, Linux',
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Point of Sale, Inventory Management, ERP',
        description: 'نظام كاشير وفواتير ومخزون أوفلاين مع مزامنة سحابية تلقائية بين الفروع.',
        url: SITE_URL,
        downloadUrl: `${SITE_URL}/download`,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EGP',
          description: 'تجربة مجانية لمدة 30 يوم بدون بطاقة ائتمان',
        },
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema).replace(/</g, "\\u003c") }}
      />
      <Preloader />

      {/* ═══ مشهد 1: Hero ═══ */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <HeroScene className="relative flex flex-1 flex-col justify-end pb-10 pt-36">
          <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
          <div aria-hidden="true" data-spot className="pointer-events-none absolute start-0 top-0 h-[700px] w-[700px] rounded-full will-change-transform" style={{ background: 'radial-gradient(circle, rgb(255 122 26 / .13), transparent 62%)' }} />
          {PILLS.map((p, i) => (
            <div key={p.t} data-hero="pill" data-m="" data-float={p.d} className={`absolute hidden lg:block ${p.c}`}>
              <div data-bob className="chip bg-bg/60 !px-5 !py-2.5 text-[15px] !text-fg backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {p.t}
              </div>
            </div>
          ))}

          <div className="container-x relative">
            <p data-hero="kicker" data-m="" className="eyebrow mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-accent" /> <span dir="ltr">FOX ERP · V2.4 · 2026</span>
            </p>
            <div data-title>
              <SplitHeading as="h1" by="lines" trigger="load" delay={0.1} className="text-[clamp(38px,9vw,160px)] font-bold leading-[1.1] tracking-tight">
                <span className="block">النت قطع،</span>
                <span className="block">والفاتورة اتحفظت،</span>
                <span className="block">وشغلك <span className="text-accent-2">كمّل.</span></span>
              </SplitHeading>
            </div>

            <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_auto_auto] lg:gap-14">
              <p data-hero="text" data-m="" className="max-w-xl text-[18px] leading-9 text-muted">
                Fox بيكمّل البيع والجرد من غير إنترنت، وأول ما النت يرجع كل فروعك تتزامن لوحدها، وتعرف أرباحك الحقيقية من غير دفاتر.
              </p>
              <div data-hero="cta" data-m="" className="flex flex-wrap gap-3">
                <Magnetic><Link href="/download" className="btn btn-primary">حمّل التطبيق <Icon name="arrow" size={18} /></Link></Magnetic>
                <Magnetic><Link href="/pricing" className="btn btn-ghost">شوف الأسعار</Link></Magnetic>
              </div>
              <Link href="#showcase" data-hero="badge" data-m="" data-cursor aria-label="انزل لجولة المنتج" className="relative hidden h-[132px] w-[132px] place-items-center lg:grid">
                <svg data-spin viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
                  <text className="fill-fg font-mono text-[10.5px] tracking-[0.28em]"><textPath href="#circ">SCROLL · EXPLORE · SCROLL · EXPLORE ·</textPath></text>
                </svg>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-on-accent"><Icon name="chevron" size={22} /></span>
              </Link>
            </div>
          </div>
        </HeroScene>
      </section>

      {/* ═══ مشهد 2: شريطان متعاكسان (السكرول بيسرّعهم) ═══ */}
      <section className="overflow-hidden border-y border-line py-8">
        <Marquee dir={1} speed={38}><Band /></Marquee>
        <Marquee dir={-1} speed={46} className="mt-2"><Band outline /></Marquee>
      </section>

      {/* ═══ مشهد 3: Manifesto (الكلمات بتنوّر مع السكرول) ═══ */}
      <section className="container-x py-32 lg:py-48">
        <Reveal as="span" className="eyebrow" dir="ltr">/ MANIFESTO</Reveal>
        <ScrubText className="mt-8 max-w-[1100px] text-[clamp(30px,4.6vw,68px)] font-semibold leading-[1.55]">
          الدفتر بيضيع، والإكسل بيتلخبط، والجرد بيتأجل. وفي الآخر ما تعرفش <span data-hl>مخزونك</span> فيه كام، ولا <span data-hl>ربحك الحقيقي</span> كام. Fox بيسجّل كل فاتورة في وقتها، ويقولك الرقم الصح.
        </ScrubText>
      </section>

      {/* ═══ مشهد 3.5: قصة الفاتورة لما النت يقطع (رسم متحرك، السكرول بيحرّكه) ═══ */}
      <OfflineStory />

      {/* ═══ مشهد 4: جولة أفقية مثبّتة ═══ */}
      <Showcase />

      {/* ═══ مشهد 6: المنصات كصفوف عملاقة ═══ */}
      <section className="border-y border-line bg-bg-2 py-24 lg:py-32">
        <div className="container-x">
          <SplitHeading by="words" className="text-[clamp(34px,5vw,72px)] font-bold leading-tight">على أي جهاز بتشتغل عليه</SplitHeading>
          <Reveal stagger={0.1} className="mt-14">
            {platforms.map((p) => (
              <Link
                key={p.name}
                href={p.ready ? '/download' : '/support'}
                data-cursor={p.ready ? '' : undefined}
                className={`flex items-center justify-between gap-6 border-t border-line py-7 ${p.ready ? 'group' : 'opacity-60'}`}
              >
                {/* الحركة للمنصة الجاهزة بس (transform بدل padding). "قريبًا" ثابتة */}
                <span className="flex items-center gap-6 transition-transform duration-500 group-hover:ltr:translate-x-6 group-hover:rtl:-translate-x-6 group-focus-visible:ltr:translate-x-6 group-focus-visible:rtl:-translate-x-6">
                  <Icon name={p.icon} size={34} className="text-muted transition-colors group-hover:text-accent" />
                  <span className="text-[clamp(30px,5vw,68px)] font-bold leading-none">{p.name}</span>
                </span>
                <span className="hidden items-center gap-3 text-[14px] text-muted sm:flex">
                  {p.meta}
                  {!p.ready && <span className="chip !text-fg">{p.file}</span>}
                </span>
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-2 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                  <Icon name="arrow" size={22} className="transition-transform duration-500 group-hover:rtl:-translate-x-1.5 group-hover:ltr:translate-x-1.5" />
                </span>
              </Link>
            ))}
            <div className="border-t border-line" />
          </Reveal>
        </div>
      </section>

      {/* ═══ مشهد 7: FAQ ═══ */}
      <section className="container-x grid gap-12 py-28 lg:grid-cols-[1fr_1.6fr] lg:py-40">
        <div>
          <Reveal as="span" className="eyebrow" dir="ltr">/ FAQ</Reveal>
          <SplitHeading by="words" className="mt-4 text-[clamp(34px,4.4vw,62px)] font-bold leading-tight">أسئلة قبل ما تبدأ</SplitHeading>
        </div>
        <Reveal><FaqAccordion items={faq} /></Reveal>
      </section>

      {/* ═══ مشهد 8: CTA ═══ */}
      <section className="relative overflow-hidden border-t border-line py-32 text-center lg:py-48">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 100%, rgb(255 122 26 / .18), transparent 70%)' }} />
        <div className="container-x relative">
          <SplitHeading by="lines" className="text-[clamp(48px,10vw,170px)] font-bold leading-[1.05] tracking-tight">
            <span className="block">جاهز تبدأ؟</span>
          </SplitHeading>
          <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnetic strength={0.4}><Link href="/sign-up" className="btn btn-primary !px-10 !py-5 !text-[17px]">ابدأ التجربة المجانية <Icon name="arrow" size={20} /></Link></Magnetic>
            <span className="text-[14px] text-muted">30 يوم · بدون بطاقة ائتمان</span>
          </Reveal>
        </div>
      </section>
    </>
  );
}
