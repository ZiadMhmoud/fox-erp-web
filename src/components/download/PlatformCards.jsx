'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/motion/Reveal';
import Magnetic from '@/components/motion/Magnetic';
import TiltCard from '@/components/motion/TiltCard';
import { gsap, useMotion } from '@/lib/gsap';
import { MOTION, MQ } from '@/lib/motion';

gsap.registerPlugin(DrawSVGPlugin);

const detectOS = () => {
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Linux/i.test(ua) && !/Android/i.test(ua)) return 'Linux';
  return null;
};

// الزرار: حلقة تقدّم (DrawSVG) ثم علامة صح ثم الانتقال لصفحة النجاح. بدون JS أو مع reduced-motion أو ctrl-click الرابط بيشتغل عادي.
// التحميل نفسه محمي في السيرفر: /download/success و /api/download بيطلبوا تسجيل دخول (JWT)، ومن غيره بيتحوّلوا لصفحة الدخول.
function DownloadButton({ href }) {
  const router = useRouter();
  const btn = useRef(null);
  const busy = useRef(false);

  const go = (e) => {
    if (busy.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!window.matchMedia(MQ.full).matches) return;
    e.preventDefault();
    busy.current = true;
    const el = btn.current;
    const d = MOTION.download;
    gsap
      .timeline({ onComplete: () => router.push(href) })
      .to(el.querySelector('[data-label]'), { autoAlpha: 0, duration: MOTION.dur.ui })
      .set(el.querySelector('[data-prog]'), { autoAlpha: 1 }, 0)
      .fromTo(el.querySelector('[data-ring]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: d.ringDur, ease: 'power1.inOut' }, 0)
      .fromTo(el.querySelector('[data-tick]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: d.tickDur }, d.ringDur)
      .to({}, { duration: d.goDelay });
  };

  return (
    <Magnetic>
      <Link ref={btn} href={href} prefetch={false} onClick={go} className="btn btn-primary relative w-full">
        <span data-label className="inline-flex items-center gap-2">
          <Icon name="download" size={18} /> تحميل الآن
        </span>
        <span data-prog aria-hidden="true" className="invisible absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="!transform-none">
            <circle data-ring cx="12" cy="12" r="9" />
            <path data-tick d="M8 12.5l3 3 5-6" />
          </svg>
        </span>
      </Link>
    </Magnetic>
  );
}

export default function PlatformCards({ platforms }) {
  const grid = useRef(null);
  const [mine, setMine] = useState(null);

  // detectOS لازم بعد الـ hydration عشان ما يحصلش mismatch
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMine(detectOS()), []);

  // أيقونة المنصة بتترسم بالـ stroke لما الكارت يدخل
  useMotion(
    (c) => {
      if (!c.full) return;
      gsap.utils.toArray('[data-icon] path', grid.current).forEach((p) =>
        gsap.from(p, {
          drawSVG: '0%',
          duration: MOTION.download.iconDur,
          scrollTrigger: { trigger: p, start: MOTION.start, once: true },
        }),
      );
    },
    grid,
    [],
  );

  // شارة "جهازك" بتعمل pop
  useMotion(
    (c) => {
      if (!mine || !c.full) return;
      gsap.from('[data-badge]', {
        scale: 0,
        duration: MOTION.dur.fast,
        delay: MOTION.download.badgeDelay,
        ease: MOTION.ease.pop,
        clearProps: 'transform',
      });
    },
    grid,
    [mine],
  );

  return (
    <div ref={grid}>
      <Reveal stagger={0.1} className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {platforms.map((p) => {
          const body = (
            <>
              {p.ready && p.name === mine && (
                <span
                  data-badge
                  className="absolute end-4 top-4 rounded-full bg-accent px-3 py-1 text-[12px] font-bold text-on-accent"
                >
                  جهازك
                </span>
              )}
              <span data-icon className="grid h-14 w-14 place-items-center rounded-2xl bg-fg/5">
                <Icon name={p.icon} size={28} />
              </span>
              <h2 className="mt-5 text-[22px] font-bold">{p.name}</h2>
              <p className="mt-1 text-[14px] text-muted">{p.meta}</p>
              <p className="mt-5 font-mono text-[12px] text-faint" dir="ltr">
                {p.file}
                {p.size && ` · ${p.size}`}
              </p>
              <div className="mt-6">
                {p.ready ? (
                  <DownloadButton href={`/download/success?platform=${p.name}`} />
                ) : (
                  <span className="btn btn-ghost w-full cursor-not-allowed opacity-70">قريبًا</span>
                )}
              </div>
            </>
          );

          return p.ready ? (
            <TiltCard
              key={p.name}
              className={`card relative flex flex-col p-8 transition-[translate,scale,box-shadow,border-color] duration-500 ${
                p.name === mine
                  ? 'z-10 scale-[1.03] border-accent shadow-[0_0_0_2px_var(--accent)] md:-translate-y-2'
                  : ''
              }`}
            >
              {body}
            </TiltCard>
          ) : (
            <div key={p.name} className="card relative flex flex-col p-8 opacity-60">
              {body}
            </div>
          );
        })}
      </Reveal>
    </div>
  );
}
