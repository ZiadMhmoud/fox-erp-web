'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';

// مؤشر مخصص: نقطة سريعة + حلقة متأخرة بتكبر فوق الروابط والأزرار. ماوس فقط ومع الحركة مفعّلة.
// الـ cursor الأصلي بيفضل ظاهر (مش بنخفيه) عشان الـ accessibility.
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);

  useMotion(
    (c) => {
      if (!c.full || !c.fine) return;
      const html = document.documentElement;
      html.classList.add('has-cursor');
      const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' });
      const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' });
      const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' });
      const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' });
      const move = (e) => {
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
      };
      const over = (e) => {
        const hot = e.target.closest?.('a, button, [data-cursor]');
        gsap.to(ring.current, { scale: hot ? 1.9 : 1, duration: 0.35, overwrite: 'auto' });
        gsap.to(dot.current, { scale: hot ? 0.4 : 1, duration: 0.25, overwrite: 'auto' });
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerover', over);
      return () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerover', over);
        html.classList.remove('has-cursor');
      };
    },
    dot,
    [],
  );

  if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
    return null;
  }

  return (
    <div aria-hidden="true">
      <div ref={ring} className="cursor cursor-ring" />
      <div ref={dot} className="cursor cursor-dot" />
    </div>
  );
}
