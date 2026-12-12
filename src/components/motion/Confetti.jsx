'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

const KEY = 'fox-download-celebration-confetti';
const COLORS = ['#ff7a1a', '#f0c24b', '#ffb066', '#d99a12', '#ffffff'];

/**
 * Confetti: قصاصات احتفالية خفيفة تظهر مرة واحدة فقط في الجلسة
 * لا تتكرر عند إعادة التحميل (refresh) أو العودة للصفحة
 * وتتوقف تماماً مع prefers-reduced-motion
 */
export default function Confetti({ count = 46 }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      // تتوقف تماماً مع تقليل الحركة
      if (!c.full) return;

      // منع التكرار عند الـ refresh أو الرجوع للصفحة عبر sessionStorage
      try {
        if (sessionStorage.getItem(KEY)) {
          return;
        }
        sessionStorage.setItem(KEY, '1');
      } catch {
        // احتياطي في حال حظر الـ storage
      }

      const box = ref.current;
      if (!box) return;

      const pieces = Array.from({ length: count }, (_, i) => {
        const p = document.createElement('i');
        const w = gsap.utils.random(6, 11);
        Object.assign(p.style, {
          position: 'absolute',
          top: '36%',
          insetInlineStart: '50%',
          width: `${w}px`,
          height: `${w * 0.45}px`,
          background: COLORS[i % COLORS.length],
          borderRadius: '2px',
          opacity: '0',
          pointerEvents: 'none',
        });
        box.appendChild(p);
        return p;
      });

      const tl = gsap.timeline({
        delay: MOTION.celebration.confettiDelay,
      });

      tl.to(pieces, {
        autoAlpha: 1,
        x: () => gsap.utils.random(-340, 340),
        y: () => gsap.utils.random(-260, -60),
        rotation: () => gsap.utils.random(-360, 360),
        duration: MOTION.celebration.confettiRise,
        ease: 'power2.out',
        stagger: { amount: 0.15 },
      }).to(
        pieces,
        {
          y: '+=500',
          rotation: '+=240',
          autoAlpha: 0,
          duration: MOTION.celebration.confettiFall,
          ease: 'power1.in',
          stagger: { amount: 0.2 },
        },
        '>-0.1',
      );

      return () => {
        tl.kill();
        pieces.forEach((p) => p.remove());
      };
    },
    ref,
    [count],
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    />
  );
}
