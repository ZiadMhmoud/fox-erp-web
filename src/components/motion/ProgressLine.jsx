'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, useMotion } from '@/lib/gsap';

// timeline عمودي: الخط بيتملّا مع السكرول (scrub) والنقاط بتنوّر لما الخط يوصلها.
// الأبناء لازم يكون فيهم عناصر [data-dot].
export default function ProgressLine({ className = '', children }) {
  const ref = useRef(null);
  const fill = useRef(null);

  useMotion(
    (c) => {
      const el = ref.current;
      const dots = gsap.utils.toArray('[data-dot]', el);
      if (!c.full) {
        gsap.set(fill.current, { scaleY: 1 });
        dots.forEach((d) => d.setAttribute('data-on', ''));
        return;
      }
      gsap.fromTo(
        fill.current,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } },
      );
      dots.forEach((d) =>
        ScrollTrigger.create({
          trigger: d,
          start: 'top 65%',
          onEnter: () => d.setAttribute('data-on', ''),
          onLeaveBack: () => d.removeAttribute('data-on'),
        }),
      );
    },
    ref,
    [],
  );

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div aria-hidden="true" className="absolute inset-y-0 start-[11px] w-px bg-line-2">
        <div ref={fill} className="h-full w-full origin-top bg-accent" />
      </div>
      {children}
    </div>
  );
}
