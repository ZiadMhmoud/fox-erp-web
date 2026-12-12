'use client';

import { useRef } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Reveal from '@/components/motion/Reveal';

/**
 * هيرو مخصص لصفحة ملاحظات الإصدارات:
 * 1) رقم الإصدار الأحدث بحجم عملاق وأرقامه تعمل roll رأسي من تحت بقناع overflow-hidden
 *    شارة "الأحدث" بتنبض بنعومة وتتوقف مع reduced-motion.
 */
export default function ReleaseHero({ latest }) {
  const root = useRef(null);
  const version = latest?.v || '2.4.0';
  const chars = `v${version}`.split('');

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);

      const digits = gsap.utils.toArray('[data-roll-char]', el);
      if (!c.full) {
        gsap.set(digits, { yPercent: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        digits,
        { yPercent: 120, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION.releases.rollDur,
          stagger: 0.06,
          ease: MOTION.ease.out,
          delay: 0.15,
        },
      );
    },
    root,
    [version],
  );

  return (
    <section ref={root} data-m="" className="relative overflow-hidden pb-14 pt-36 lg:pt-44">
      {/* خلفية جمالية */}
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 100% at 50% 0%, rgb(255 122 26 / .14), transparent 70%)',
        }}
      />

      <div className="container-x relative">
        <div className="flex flex-wrap items-center gap-3">
          <Reveal as="span" className="eyebrow" dir="ltr">
            / RELEASES
          </Reveal>
          {/* شارة الأحدث بتنبض */}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-0.5 text-[12px] font-bold text-accent shadow-[0_0_12px_var(--accent)/25]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span>الإصدار الأحدث</span>
          </span>
        </div>

        {/* عرض رقم الإصدار الأحدث بحجم عملاق وأرقام تعمل roll */}
        <div className="mt-4 flex flex-wrap items-baseline gap-6">
          <div
            dir="ltr"
            className="flex overflow-hidden font-mono text-[clamp(60px,10vw,120px)] font-black leading-none tracking-tight text-accent select-none"
          >
            {chars.map((ch, idx) => (
              <span
                key={idx}
                data-roll-char
                className="inline-block"
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="text-start">
            <h1 className="text-[28px] font-bold sm:text-[36px]">كل جديد في Fox</h1>
            <p className="mt-1 text-[15px] text-muted">
              بتاريخ {latest?.date} · بنحدّث التطبيق باستمرار لتقديم أفضل أداء.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
