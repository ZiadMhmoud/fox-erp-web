'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';
import { MOTION, fmt } from '@/lib/motion';

// عدّاد من 0 للقيمة بـ ScrollTrigger. القيمة النهائية بتتكتب في الـ SSR (SEO + بدون CLS)،
// والحركة بتعدّل نفس الـ text node فقط.
export default function Counter({ to, prefix = '', suffix = '', decimals = 0, duration = MOTION.dur.count, className, onDone }) {
  const ref = useRef(null);
  const text = (v) => `${prefix}${decimals ? v.toFixed(decimals) : fmt(v)}${suffix}`;

  useMotion(
    (c) => {
      const node = ref.current.firstChild;
      if (!c.full) return;
      const o = { v: 0 };
      node.nodeValue = text(0);
      gsap.to(o, {
        v: to,
        duration,
        ease: MOTION.ease.soft,
        onUpdate: () => (node.nodeValue = text(o.v)),
        onComplete: onDone,
        scrollTrigger: { trigger: ref.current, start: 'top 94%', once: true },
      });
    },
    ref,
    [to, prefix, suffix, decimals],
  );

  return (
    <span ref={ref} className={className} dir="ltr" suppressHydrationWarning>
      {text(to)}
    </span>
  );
}
