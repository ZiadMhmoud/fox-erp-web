'use client';

import { useRef } from 'react';
import { SplitText } from 'gsap/SplitText';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

gsap.registerPlugin(SplitText);

// فقرة كبيرة: الكلمات بتنوّر واحدة واحدة مع السكرول (scrub). التقسيم بالكلمات فقط (ligatures العربي سليمة).
export default function ScrubText({ as: Tag = 'p', className = '', children }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      const el = ref.current;
      ready(el);
      if (!c.full) return;
      SplitText.create(el, {
        type: 'words',
        autoSplit: true,
        onSplit(self) {
          const step = 0.12;
          const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
          tl.fromTo(self.words, { opacity: 0.14 }, { opacity: 1, stagger: step }, 0);
          // الكلمات جوا [data-hl] بتتلوّن بالـ accent لما الـ scrub يوصلها (اللون في globals.css من --hl)
          self.words.forEach((w, i) => w.closest('[data-hl]') && tl.fromTo(w, { '--hl': 0 }, { '--hl': 1, duration: MOTION.dur.base }, i * step));
          return tl;
        },
      });
    },
    ref,
    [],
  );

  return (
    <Tag ref={ref} data-m="" className={className}>
      {children}
    </Tag>
  );
}
