'use client';

import { useRef } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Icon from '@/components/ui/Icon';

// خطوات الشغل جوّا إطار جهاز: device="mac" لاب ماك بوك، device="linux" نافذة لينكس.
// الكلام بيظهر بـ mask reveal (بيطلع من تحت قناع) مش كتابة حرف حرف، والدوائر بتعمل pop.
export default function StepsCard({ steps = [], out = '', title = '', device = 'mac', className = '' }) {
  const root = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);
      if (!c.full) return;

      const $ = (sel) => gsap.utils.toArray(sel, el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: MOTION.start, once: true } });
      tl.from($('[data-line]'), { scaleY: 0, duration: MOTION.dur.slow, ease: 'none' })
        .from($('[data-dot]'), { scale: 0, duration: MOTION.story.popDur, ease: MOTION.ease.pop, stagger: MOTION.stagger.loose }, 0)
        .from($('[data-txt]'), { yPercent: 115, duration: MOTION.dur.base, stagger: MOTION.stagger.loose }, 0.1)
        .from($('[data-out]'), { autoAlpha: 0, y: 10, duration: MOTION.dur.fast }, '>-0.2');
    },
    root,
    [steps],
  );

  const content = (
    <>
      <div className="p-6">
        <p className="font-mono text-[11px] uppercase tracking-[.14em] text-accent-2">الشغل خطوة بخطوة</p>
        <ol className="relative mt-5 space-y-5">
          <span aria-hidden="true" data-line className="absolute bottom-6 start-4 top-4 w-px origin-top bg-accent/40" />
          {steps.map((s, i) => (
            <li key={i} className="relative flex items-start gap-4">
              <span data-dot className="z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-accent bg-bg font-mono text-[13px] font-semibold text-accent">
                {i + 1}
              </span>
              <span className="block overflow-hidden pt-1">
                <span data-txt className="block text-[16px] leading-7 text-fg">{s}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      {out && (
        <div data-out className="flex items-start gap-2.5 border-t border-dashed border-line-2 bg-accent/[0.06] px-6 py-4 text-[15px] leading-7 text-fg">
          <Icon name="check" size={18} className="mt-1 shrink-0 text-accent" />
          <p>{out}</p>
        </div>
      )}
    </>
  );

  return (
    <div ref={root} data-m="" className={className}>
      {device === 'mac' ? (
        <>
          {/* شاشة ماك بوك: إطار أسود + نوتش + قاعدة */}
          <div className="relative rounded-[18px] border-[9px] border-[#232326] bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)] ring-1 ring-fg/10">
            <span aria-hidden="true" className="absolute -top-[9px] left-1/2 h-[14px] w-24 -translate-x-1/2 rounded-b-xl bg-[#232326]" />
            <div dir="ltr" className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="mx-auto pe-10 text-[12px] text-faint">Fox ERP · <bdi>{title}</bdi></span>
            </div>
            {content}
          </div>
          <div aria-hidden="true" className="relative mx-[-4%] h-3.5 rounded-b-[16px] bg-gradient-to-b from-[#4a4a4e] to-[#26262a]">
            <span className="absolute left-1/2 top-0 h-1.5 w-24 -translate-x-1/2 rounded-b-md bg-[#18181a]" />
          </div>
        </>
      ) : (
        /* نافذة لينكس بشريط عنوان GNOME: الأزرار يمين، وزر الإغلاق برتقالي */
        <div className="overflow-hidden rounded-xl border border-line-2 bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)]">
          <div dir="ltr" className="flex items-center gap-2 bg-[#2d2d2d] px-3 py-2 text-[#e8e8e8]">
            <span className="mx-auto ps-[84px] text-[12.5px] font-semibold">Fox ERP · <bdi>{title}</bdi></span>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10"><span className="h-px w-2.5 bg-current" /></span>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10"><span className="h-2.5 w-2.5 rounded-[2px] border border-current" /></span>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#e95420] text-white"><Icon name="x" size={12} strokeWidth={2.2} /></span>
          </div>
          {content}
        </div>
      )}
    </div>
  );
}
