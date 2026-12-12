'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';
import { MOTION, fmt } from '@/lib/motion';

// عدّاد أرقام ذكي: يشتغل مع السكرول (trigger="scroll") أو عند تغيّر القيمة (مثل tabs الأسعار).
// يحافظ على الـ SSR لتفادي CLS ودعم الـ SEO.
export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration,
  trigger = 'auto',
  className,
}) {
  const ref = useRef(null);
  const prev = useRef(trigger === 'scroll' ? 0 : value);
  const text = (v) => `${prefix}${decimals ? v.toFixed(decimals) : fmt(v)}${suffix}`;

  useMotion(
    (c) => {
      const node = ref.current?.firstChild;
      if (!node) return;

      if (!c.full) {
        node.nodeValue = text(value);
        return;
      }

      const o = { v: trigger === 'scroll' ? 0 : prev.current };
      if (trigger === 'scroll') {
        node.nodeValue = text(0);
        gsap.to(o, {
          v: value,
          duration: duration ?? MOTION.dur.count,
          ease: MOTION.ease.soft,
          onUpdate: () => {
            if (node) node.nodeValue = text(o.v);
          },
          scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true },
        });
      } else {
        if (prev.current === value) {
          node.nodeValue = text(value);
          return;
        }
        prev.current = value;
        gsap.to(o, {
          v: value,
          duration: duration ?? MOTION.dur.fast + 0.2,
          ease: MOTION.ease.soft,
          onUpdate: () => {
            if (node) node.nodeValue = text(o.v);
          },
          onComplete: () => {
            if (node) node.nodeValue = text(value);
          },
        });
      }
    },
    ref,
    [value, prefix, suffix, decimals, trigger, duration],
  );

  return (
    <span ref={ref} className={className} dir="ltr" suppressHydrationWarning>
      {text(value)}
    </span>
  );
}
