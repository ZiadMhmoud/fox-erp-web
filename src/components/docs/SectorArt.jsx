'use client';

import { useRef } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Icon from '@/components/ui/Icon';

// أيقونة القطاع بحجم كبير بتترسم بالـ stroke مع سكرول الصفحة (scrub).
export default function SectorArt({ name, className = '' }) {
  const root = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      const path = el?.querySelector('path');
      if (!path) return;
      ready(el);
      if (!c.full) return;
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 40%', scrub: MOTION.story.scrub },
        },
      );
    },
    root,
    [name],
  );

  return (
    <div ref={root} data-m="" aria-hidden="true" className={`text-accent ${className}`}>
      <Icon name={name} size={168} strokeWidth={0.7} />
    </div>
  );
}
