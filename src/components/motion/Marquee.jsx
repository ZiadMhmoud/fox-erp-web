'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, useMotion } from '@/lib/gsap';

// شريط متحرك لا نهائي. السكرول بيسرّعه (timeScale بسرعة السكرول) وبيرجع لسرعته العادية.
// dir=1 بيتحرك يمين (في RTL)، dir=-1 يسار. الـ track التاني دايمًا في الجهة اللي المحتوى جاي منها (seamless).
// children لازم يكون أعرض من الشاشة (كرّر العناصر جواه).
export default function Marquee({ dir = 1, speed = 40, className = '', children }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      if (!c.full) return;
      const tracks = gsap.utils.toArray('.marquee-track', ref.current);
      const rtl = getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1;
      const tween = gsap.to(tracks, { xPercent: rtl * dir * 100, ease: 'none', repeat: -1, duration: speed });
      const st = ScrollTrigger.create({
        trigger: ref.current,
        onUpdate: (self) => {
          const boost = Math.min(5, 1 + Math.abs(self.getVelocity()) / 500);
          gsap.timeline({ overwrite: true }).to(tween, { timeScale: boost, duration: 0.2 }).to(tween, { timeScale: 1, duration: 1.2 });
        },
        onToggle: (s) => tween.paused(!s.isActive),
      });
      return () => st.kill();
    },
    ref,
    [dir, speed],
  );

  return (
    <div ref={ref} className={`marquee ${dir === -1 ? 'flex-row-reverse' : ''} ${className}`} aria-hidden="true">
      <div className="marquee-track">{children}</div>
      <div className="marquee-track">{children}</div>
    </div>
  );
}
