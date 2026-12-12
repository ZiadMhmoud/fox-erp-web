'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, useMotion } from '@/lib/gsap';

// خلفية حية: blobs بتتحرك ببطء + parallax مع الماوس (ديسكتوب بس). بتتوقف لما تخرج من الشاشة.
export default function AmbientBg({ className = '' }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      if (!c.full || !c.desktop) return; // الحركة على الديسكتوب بس، الموبايل بيشوف الـ blobs ثابتة
      const el = ref.current;
      const blobs = gsap.utils.toArray('[data-depth]', el);
      const drift = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
      blobs.forEach((b, i) => drift.to(b, { xPercent: i % 2 ? -14 : 14, yPercent: i % 2 ? 10 : -12, duration: 7 + i * 2 }, 0));
      ScrollTrigger.create({ trigger: el, onToggle: (s) => drift.paused(!s.isActive) });

      if (!c.fine) return;
      const setters = blobs.map((b) => ({
        x: gsap.quickTo(b, 'x', { duration: 1.2 }),
        y: gsap.quickTo(b, 'y', { duration: 1.2 }),
        d: Number(b.dataset.depth),
      }));
      const move = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        setters.forEach((s) => {
          s.x(nx * s.d);
          s.y(ny * s.d);
        });
      };
      window.addEventListener('pointermove', move);
      return () => window.removeEventListener('pointermove', move);
    },
    ref,
    [],
  );

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div data-depth="60" className="blob -top-40 -right-24 h-[560px] w-[560px]" style={{ background: 'radial-gradient(circle, rgb(255 122 26 / .16), transparent 68%)' }} />
      <div data-depth="-45" className="blob top-1/3 -left-40 h-[620px] w-[620px]" style={{ background: 'radial-gradient(circle, rgb(240 194 75 / .12), transparent 68%)' }} />
      <div data-depth="30" className="blob -bottom-52 right-1/3 h-[480px] w-[480px]" style={{ background: 'radial-gradient(circle, rgb(255 122 26 / .08), transparent 68%)' }} />
    </div>
  );
}
