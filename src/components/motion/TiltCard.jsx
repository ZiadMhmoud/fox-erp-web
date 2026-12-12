'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';

// كارت: tilt + lift عند hover ولمعان بيتبع المؤشر (--mx/--my). ماوس فقط، مفيش tilt على اللمس.
export default function TiltCard({ max = 7, className, children, ...rest }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      if (!c.full || !c.fine) return;
      const el = ref.current;
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5 });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5 });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * max * 2);
        rx((0.5 - py) * max * 2);
        el.style.setProperty('--mx', `${px * 100}%`);
        el.style.setProperty('--my', `${py * 100}%`);
      };
      // الـ perspective بيتحط وقت الـ hover (مش في الـ mount) عشان clearProps بتاع Reveal ما يمسحوش
      const enter = () => gsap.to(el, { y: -6, transformPerspective: 900, duration: 0.35, overwrite: 'auto' });
      const leave = () => {
        rx(0);
        ry(0);
        gsap.to(el, { y: 0, duration: 0.45, overwrite: 'auto' });
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerenter', enter);
        el.removeEventListener('pointerleave', leave);
      };
    },
    ref,
    [max],
  );

  return (
    <div ref={ref} className={`spot ${className ?? ''}`} {...rest}>
      {children}
    </div>
  );
}
