'use client';

import { useRef } from 'react';
import { SplitText } from 'gsap/SplitText';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

gsap.registerPlugin(SplitText);

// عنوان بيظهر كلمة كلمة (by="words") أو سطر سطر (by="lines") بـ mask reveal.
// مفيش تقطيع للحروف عمدًا: ده بيكسر الـ ligatures في العربي.
// trigger="load" للـ hero (بيشتغل فورًا)، "scroll" لباقي الأقسام.
export default function SplitHeading({ as: Tag = 'h2', by = 'words', trigger = 'scroll', delay = 0, className, children }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      const el = ref.current;
      if (!c.full) {
        ready(el);
        return;
      }
      SplitText.create(el, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true, // بيعيد التقطيع لما الخط يتحمّل أو الشاشة تتغير
        onSplit(self) {
          ready(el);
          const t = gsap.from(by === 'lines' ? self.lines : self.words, {
            yPercent: 115,
            duration: MOTION.dur.base,
            stagger: MOTION.stagger.base,
            delay,
            scrollTrigger: trigger === 'scroll' ? { trigger: el, start: MOTION.start, once: true } : undefined,
          });
          // لو الـ preloader شغّال، عنوان الـ hero بيستنى event "fox:ready"
          if (trigger === 'load' && document.documentElement.dataset.pre === 'busy') {
            t.pause();
            window.addEventListener('fox:ready', () => t.play(), { once: true });
          }
          return t;
        },
      });
    },
    ref,
    [by, trigger, delay],
  );

  return (
    <Tag ref={ref} data-m="" className={className}>
      {children}
    </Tag>
  );
}
