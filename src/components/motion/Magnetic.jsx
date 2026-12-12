'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';

// عنصر "مغناطيسي": بيتحرك ناحية المؤشر. ماوس فقط (fine pointer) ومع الحركة مفعّلة.
export default function Magnetic({ strength = 0.35, className, children }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      if (!c.full || !c.fine) return;
      const el = ref.current;
      const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * strength);
        y((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const leave = () => {
        x(0);
        y(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    ref,
    [strength],
  );

  return (
    <span ref={ref} className={`inline-block ${className ?? ''}`}>
      {children}
    </span>
  );
}
