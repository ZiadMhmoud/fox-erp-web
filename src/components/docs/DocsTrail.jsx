'use client';

import { useRef } from 'react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

// مسار متعرّج في هامش المحتوى: الخط بيترسم والأيقونة بتمشي عليه مع السكرول (scrub).
// لازم يتحط جوا عنصر relative، وبيتزامن مع طوله كله.
export default function DocsTrail() {
  const root = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);
      const path = el.querySelector('[data-base]');
      const trail = el.querySelector('[data-trail]');
      const icon = el.querySelector('[data-icon]');
      if (!c.full) {
        gsap.set(icon, { autoAlpha: 0 });
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el.parentElement, start: 'top 60%', end: 'bottom 60%', scrub: MOTION.story.scrub },
      });
      tl.from(trail, { drawSVG: '0%', ease: 'none' }).to(
        icon,
        { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, ease: 'none' },
        0,
      );
    },
    root,
    [],
  );

  const d = 'M12 0 C24 80 0 160 12 240 S24 400 12 480 S0 640 12 720 S24 880 12 1000';
  return (
    <div ref={root} data-m="" aria-hidden="true" className="pointer-events-none absolute inset-y-0 -start-10 hidden w-7 lg:block">
      <svg viewBox="0 0 24 1000" preserveAspectRatio="none" className="h-full w-full overflow-visible" fill="none">
        <path data-base d={d} stroke="var(--line-2)" strokeWidth="1.5" />
        <path data-trail d={d} stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span
        data-icon
        className="absolute start-0 top-0 grid h-7 w-7 place-items-center rounded-full bg-accent font-mono text-[12px] font-bold text-on-accent shadow-[0_0_14px_var(--accent)]"
      >
        F
      </span>
    </div>
  );
}
