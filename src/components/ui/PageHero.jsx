import Reveal from '@/components/motion/Reveal';
import SplitHeading from '@/components/motion/SplitHeading';

// ترويسة موحدة لصفحات المحتوى: عنوان عملاق بـ mask reveal، وخط بيترسم تحته.
export default function PageHero({ eyebrow, title, text, children }) {
  return (
    <section className="relative overflow-hidden pb-14 pt-40 lg:pt-48">
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[460px]" style={{ background: 'radial-gradient(ellipse 55% 100% at 50% 0%, rgb(255 122 26 / .12), transparent 70%)' }} />
      <div className="container-x relative">
        <Reveal as="span" className="eyebrow" dir="ltr">/ {eyebrow}</Reveal>
        <SplitHeading as="h1" by="words" trigger="load" className="mt-5 max-w-5xl text-[clamp(44px,8vw,128px)] font-bold leading-[1.1] tracking-tight">
          {title}
        </SplitHeading>
        {text && (
          <Reveal as="p" delay={0.25} className="mt-8 max-w-2xl text-[18px] leading-9 text-muted">
            {text}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
