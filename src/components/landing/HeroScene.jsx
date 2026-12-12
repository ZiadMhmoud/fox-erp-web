'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

// مشهد الـ Hero: ترتيب دخول سينمائي متتابع
// 1) Kicker
// 2) Title (عبر SplitHeading line mask)
// 3) الوصف (Text)
// 4) الأزرار (CTAs)
// 5) الـ Badge والـ Pills
// + Parallax خفيف مع السكرول للعناصر الخلفية و quickTo للماوس (fine pointer).
export default function HeroScene({ className, children }) {
  const ref = useRef(null);

  useMotion(
    (c) => {
      const el = ref.current;
      const q = (s) => gsap.utils.toArray(s, el);
      ready(q('[data-hero]'));
      if (!c.full) return;

      const busy = false;
      const tl = gsap.timeline({ paused: false, defaults: { ease: MOTION.ease.out } });

      // 1) Kicker
      tl.from(q('[data-hero="kicker"]'), { autoAlpha: 0, y: 16, duration: MOTION.dur.fast }, 0.05)
        // 2) الوصف يبدأ بعد العنوان
        .from(q('[data-hero="text"]'), { autoAlpha: 0, y: 24, duration: MOTION.dur.base }, 0.65)
        // 3) الأزرار
        .from(q('[data-hero="cta"] > *'), { autoAlpha: 0, y: 20, duration: MOTION.dur.fast, stagger: MOTION.stagger.base }, 0.85)
        // 4) الـ Badge
        .from(q('[data-hero="badge"]'), { autoAlpha: 0, rotation: -90, scale: 0.6, duration: MOTION.dur.base, ease: MOTION.ease.soft }, 1.0)
        // 5) الـ Pills
        .from(q('[data-hero="pill"]'), { autoAlpha: 0, scale: 0.6, duration: MOTION.dur.base, stagger: MOTION.stagger.tight, ease: MOTION.ease.pop }, 1.1);

      const go = () => tl.play();
      if (busy) window.addEventListener('fox:ready', go, { once: true });

      // شارة دوّارة وعوم خفيف للـ pills
      const loops = [gsap.to(q('[data-spin]'), { rotation: 360, duration: 18, ease: 'none', repeat: -1 })];
      q('[data-bob]').forEach((b, i) =>
        loops.push(gsap.to(b, {
          yPercent: i % 2 ? 12 : -12,
          duration: 2.6 + i * 0.4,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        })),
      );
      // الحركات اللانهائية بتتوقف لما الـ hero يخرج من الشاشة
      ScrollTrigger.create({ trigger: el, onToggle: (s) => loops.forEach((t) => t.paused(!s.isActive)) });

      // ═══ Parallax خفيف مع السكرول ═══
      // العنوان يرتفع بهدوء
      gsap.to(q('[data-title]'), {
        yPercent: -15,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });

      // شبكة الخلفية وهالة الضوء
      gsap.to(q('.grid-bg'), {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });
      gsap.to(q('[data-spot]'), {
        yPercent: 28,
        scale: 1.1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });

      // Parallax بالماوس (desktop & fine pointer فقط بـ quickTo)
      let off = () => {};
      if (c.fine && c.desktop) {
        const spot = q('[data-spot]')[0];
        const sx = spot ? gsap.quickTo(spot, 'x', { duration: 0.9 }) : null;
        const sy = spot ? gsap.quickTo(spot, 'y', { duration: 0.9 }) : null;
        const floats = q('[data-float]').map((f) => ({
          x: gsap.quickTo(f, 'x', { duration: 1.1 }),
          y: gsap.quickTo(f, 'y', { duration: 1.1 }),
          d: Number(f.dataset.float),
        }));

        const move = (e) => {
          const r = el.getBoundingClientRect();
          if (sx && sy) {
            sx(e.clientX - r.left - 350);
            sy(e.clientY - r.top - 350);
          }
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          floats.forEach((f) => {
            f.x(nx * f.d);
            f.y(ny * f.d);
          });
        };
        window.addEventListener('pointermove', move);
        off = () => window.removeEventListener('pointermove', move);
      }

      return () => {
        window.removeEventListener('fox:ready', go);
        off();
      };
    },
    ref,
    [],
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
