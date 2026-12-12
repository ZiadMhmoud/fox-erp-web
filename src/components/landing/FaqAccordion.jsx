'use client';

import { useRef, useState } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Icon from '@/components/ui/Icon';

// أكورديون سلس: stagger عند دخول الـ viewport، وفتح/غلق ناعم بـ CSS grid-rows trick بدون حسابات DOM ثقيلة
export default function FaqAccordion({ items }) {
  const [open, setOpen] = useState(0);
  const root = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      ready(el);
      if (!c.full) return;

      const cards = gsap.utils.toArray('[data-faq-item]', el);
      gsap.from(cards, {
        autoAlpha: 0,
        y: MOTION.dist.sm,
        duration: MOTION.dur.fast,
        stagger: MOTION.stagger.tight,
        ease: MOTION.ease.out,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: el, start: MOTION.start, once: true },
      });
    },
    root,
    [],
  );

  return (
    <div ref={root} data-m="" className="space-y-3">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div
            key={it.q}
            data-faq-item
            className={`card overflow-hidden transition-all duration-300 ${
              on ? 'border-accent/40 bg-surface-2' : 'hover:border-line-2'
            }`}
          >
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`faq-${i}`}
              onClick={() => setOpen(on ? -1 : i)}
              className="group flex w-full items-center justify-between gap-4 p-5 text-start transition-colors"
            >
              <span className={`text-[16px] font-semibold transition-colors duration-200 ${on ? 'text-accent-2' : 'group-hover:text-fg'}`}>
                {it.q}
              </span>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                on ? 'border-accent bg-accent text-on-accent rotate-180' : 'border-line-2 text-muted group-hover:border-line'
              }`}>
                <Icon name="chevron" size={18} />
              </span>
            </button>
            <div
              id={`faq-${i}`}
              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p
                  className={`px-5 pb-5 text-[15px] leading-7 text-muted transition-all duration-300 ${
                    on ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                  }`}
                >
                  {it.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
