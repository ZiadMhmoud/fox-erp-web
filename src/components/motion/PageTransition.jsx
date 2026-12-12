'use client';

import { useRef, ViewTransition } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

// انتقال ناعم وسريع بين الصفحات (أقل من ~350ms) بدون تأخير للـ App Router navigation.
// يجمع بين React 19 View Transitions الأصلية ودخول ناعم عبر useMotion.
export default function PageTransition({ children, variant = 'page' }) {
  const ref = useRef(null);
  const cls = variant === 'ui' ? 'm-ui' : 'm-page';

  useMotion(
    (c) => {
      const el = ref.current;
      ready(el);
      if (!c.full) return;

      const isUi = variant === 'ui';
      gsap.fromTo(
        el,
        {
          autoAlpha: 0.75,
          y: isUi ? MOTION.dist.sm / 2 : MOTION.dist.sm,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: isUi ? MOTION.dur.ui : 0.35,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity,visibility',
        },
      );
    },
    ref,
    [variant],
  );

  return (
    <ViewTransition enter={cls} exit={cls} default="none">
      <div ref={ref} data-m="" className="w-full">
        {children}
      </div>
    </ViewTransition>
  );
}
