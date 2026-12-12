'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, useMotion } from '@/lib/gsap';

const COUNT = 28;

// جزيئات بتطفو لفوق وتختفي في هيرو التوثيق. ديسكتوب بس، وبتوقف لما الهيرو يخرج من الشاشة.
export default function DocsParticles() {
  const root = useRef(null);

  useMotion(
    (c) => {
      if (!c.full || !c.desktop) return; // خارج الشرط الجزيئات فضلت مخفية (opacity 0 في الـ style)
      const el = root.current;
      const group = gsap.timeline();
      gsap.utils.toArray('[data-p]', el).forEach((p) => {
        const size = gsap.utils.random(5, 12);
        gsap.set(p, { left: `${gsap.utils.random(0, 100)}%`, top: `${gsap.utils.random(35, 100)}%`, width: size, height: size });
        group.fromTo(
          p,
          { opacity: gsap.utils.random(0.6, 1), x: 0, y: 0 },
          {
            y: () => gsap.utils.random(-150, -50),
            x: () => gsap.utils.random(-30, 30),
            opacity: 0,
            duration: () => gsap.utils.random(3, 6),
            delay: gsap.utils.random(0, 4),
            ease: 'none',
            repeat: -1,
            repeatRefresh: true,
          },
          0,
        );
      });
      ScrollTrigger.create({ trigger: el, onToggle: (s) => group.paused(!s.isActive) });
    },
    root,
    [],
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: COUNT }, (_, i) => (
        <span
          key={i}
          data-p
          className={`absolute rounded-full shadow-[0_0_10px_var(--accent)] ${i % 3 ? 'bg-accent' : 'bg-accent-2'}`}
          style={{ opacity: 0 }}
        />
      ))}
    </div>
  );
}
