'use client';

import { useRef } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';

// كلمة FOX عملاقة في الفوتر: الحروف بتطلع من mask وبتتحرك مع السكرول (scrub). لاتيني فقط فالتقسيم لحروف آمن.
export default function FooterWordmark() {
  const ref = useRef(null);

  useMotion(
    (c) => {
      const el = ref.current;
      const chars = gsap.utils.toArray('[data-ch]', el);
      ready(el);
      if (!c.full) return;
      gsap.from(chars, {
        yPercent: 105,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 98%', end: 'bottom 75%', scrub: 0.6 },
      });
    },
    ref,
    [],
  );

  return (
    <div ref={ref} data-m="" aria-hidden="true" className="flex select-none justify-center font-bold leading-[0.8] tracking-tighter text-fg" dir="ltr">
      {['F', 'O', 'X'].map((ch) => (
        <span key={ch} className="mask-line pb-[0.04em] text-[clamp(160px,34vw,520px)]">
          <span data-ch className="block">{ch}</span>
        </span>
      ))}
    </div>
  );
}
