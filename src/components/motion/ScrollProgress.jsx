'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';

// مؤشر تقدّم السكرول أعلى الصفحة: متزامن مع Lenis بـ scrub فائق النعومة
export default function ScrollProgress() {
  const ref = useRef(null);

  useMotion(
    (c) => {
      if (!c.full) return;
      gsap.fromTo(
        ref.current,
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } },
      );
    },
    ref,
    [],
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-right bg-gradient-to-l from-accent via-accent-2 to-accent shadow-[0_0_12px_var(--accent)]"
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
