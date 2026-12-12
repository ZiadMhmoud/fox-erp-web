'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION, MQ } from '@/lib/motion';

const D = { pathLength: 1, strokeDasharray: 1 };

const STORIES = [
  {
    tag: 'نقطة بيع أوفلاين',
    title: 'إصدار وطباعة الفواتير بدون توقف',
    text: 'سجّل مبيعاتك وحرّك مخزونك حتى في حال انقطاع الإنترنت التام.',
    visual: (
      <svg key="s1" viewBox="0 0 280 200" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path data-draw {...D} d="M70 25h140v150l-17.5-12-17.5 12-17.5-12-17.5 12-17.5-12-17.5 12-17.5-12-17.5 12V25z" className="stroke-fg" />
        <path data-draw {...D} d="M100 65h80" className="stroke-muted" />
        <path data-draw {...D} d="M100 95h55" className="stroke-muted" />
        <path data-draw {...D} d="M100 125h80" className="stroke-muted" />
        <path data-draw {...D} d="M100 150h80" className="stroke-accent" strokeWidth="3" />
        <circle data-pop className="fill-accent stroke-none" cx="190" cy="50" r="7" />
      </svg>
    ),
  },
  {
    tag: 'مزامنة سحابية ذكية',
    title: 'كل فروعك متصلة في نظام واحد',
    text: 'تتزامن البيانات تلقائيًا فور عودة الاتصال بدون أي تعارض أو تدخل يدوي.',
    visual: (
      <svg key="s2" viewBox="0 0 280 200" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2">
        <path data-draw {...D} d="M60 150L140 70M220 150L140 70M140 155L140 70" className="stroke-line-2" />
        <circle data-pop className="fill-accent stroke-none" cx="140" cy="65" r="24" />
        <rect data-pop className="stroke-fg" x="38" y="135" width="44" height="30" rx="7" />
        <rect data-pop className="stroke-fg" x="118" y="140" width="44" height="30" rx="7" />
        <rect data-pop className="stroke-fg" x="198" y="135" width="44" height="30" rx="7" />
      </svg>
    ),
  },
  {
    tag: 'لوحات مؤشرات حية',
    title: 'قرارات دقيقة مبنية على الأرقام',
    text: 'أرباحك وتدفقاتك النقدية ومقارنات الفترات متاحة أمامك في أي لحظة.',
    visual: (
      <svg key="s3" viewBox="0 0 280 200" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2">
        <path data-draw {...D} d="M35 25v150h210" className="stroke-line-2" />
        <path data-fade d="M35 150L85 115L140 128L190 75L235 45V175H35z" className="fill-accent/15 stroke-none" />
        <path data-draw {...D} d="M35 150L85 115L140 128L190 75L235 45" className="stroke-accent" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle data-pop className="fill-bg stroke-accent" strokeWidth="2.5" cx="85" cy="115" r="6" />
        <circle data-pop className="fill-bg stroke-accent" strokeWidth="2.5" cx="140" cy="128" r="6" />
        <circle data-pop className="fill-bg stroke-accent" strokeWidth="2.5" cx="190" cy="75" r="6" />
        <circle data-pop className="fill-bg stroke-accent" strokeWidth="2.5" cx="235" cy="45" r="6" />
      </svg>
    ),
  },
];

/**
 * AuthSideStory: لوحة السرد الجانبية لصفحات الدخول
 * - 3 جمل قصيرة تتبدّل تلقائيًا بحركة mask وشريط تقدّم
 * - رسوم SVG تفاعلية مرسومة بالأسلوب الموحد
 * - التوقف عند الكتابة في الفورم أو إخفاء التاب
 * - دعم Reduced Motion وإمكانية الوصول
 */
export default function AuthSideStory({ isPaused = false }) {
  const rootRef = useRef(null);
  const textRef = useRef(null);
  const svgRef = useRef(null);
  const progRefs = useRef([]);
  const tweenRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // إعداد وتشغيل الرسوم التفاعلية لكل قصة
  useMotion(
    (c) => {
      const el = rootRef.current;
      if (!el) return;
      ready(el);

      const drawEls = el.querySelectorAll('[data-draw]');
      const popEls = el.querySelectorAll('[data-pop]');
      const fadeEls = el.querySelectorAll('[data-fade]');

      if (!c.full) {
        drawEls.forEach((d) => (d.style.strokeDashoffset = '0'));
        popEls.forEach((p) => (p.style.transform = 'none'));
        fadeEls.forEach((f) => (f.style.opacity = '1'));
        if (progRefs.current[0]) gsap.set(progRefs.current[0], { scaleX: 1 });
        return;
      }

      // تشغيل رسم الـ SVG الحالي
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      if (drawEls.length) {
        tl.fromTo(drawEls, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: MOTION.authStory.drawDur, stagger: 0.1 });
      }
      if (popEls.length) {
        tl.fromTo(popEls, { scale: 0 }, { scale: 1, duration: MOTION.authStory.popDur, stagger: 0.05, ease: 'back.out(2)' }, 0.15);
      }
      if (fadeEls.length) {
        tl.fromTo(fadeEls, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.3);
      }
    },
    rootRef,
    [activeIdx],
  );

  // حلقة التبديل التلقائي مع شريط التقدّم وإيقافها عند الكتابة أو إخفاء التاب
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia(MQ.reduce).matches) return;

    const progEl = progRefs.current[activeIdx];
    if (!progEl) return;

    // إعادة ضبط الأشرطة السابقة واللاحقة
    progRefs.current.forEach((p, i) => {
      if (!p) return;
      if (i < activeIdx) gsap.set(p, { scaleX: 1 });
      else if (i > activeIdx) gsap.set(p, { scaleX: 0 });
    });

    const nextIdx = (activeIdx + 1) % STORIES.length;

    // Tween شريط التقدّم
    const tw = gsap.fromTo(
      progEl,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: MOTION.authStory.interval,
        ease: 'none',
        onComplete: () => {
          // حركة mask للتبديل السلس
          const txt = textRef.current;
          if (txt) {
            gsap
              .timeline()
              .to(txt, {
                yPercent: -100,
                duration: MOTION.authStory.transitionDur,
                ease: 'power2.in',
                onComplete: () => {
                  setActiveIdx(nextIdx);
                  gsap.set(txt, { yPercent: 100 });
                },
              })
              .to(txt, {
                yPercent: 0,
                duration: MOTION.authStory.transitionDur,
                ease: 'power2.out',
              });
          } else {
            setActiveIdx(nextIdx);
          }
        },
      },
    );

    tweenRef.current = tw;

    // إيقاف عند الكتابة
    if (isPaused) {
      tw.pause();
    } else {
      tw.resume();
    }

    // إيقاف عند إخفاء التاب
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        tw.pause();
      } else if (!isPaused) {
        tw.resume();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      tw.kill();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [activeIdx, isPaused]);

  const story = STORIES[activeIdx];

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-m=""
      className="card relative hidden flex-col justify-between overflow-hidden border-line bg-surface-2/40 p-8 backdrop-blur-xl lg:flex lg:p-10"
    >
      {/* شريط مؤشرات التقدّم الثلاثة */}
      <div>
        <div className="flex gap-2.5">
          {STORIES.map((_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line-2">
              <div
                ref={(el) => (progRefs.current[i] = el)}
                className="h-full w-full origin-right bg-accent"
                style={{ transform: i < activeIdx ? 'scaleX(1)' : 'scaleX(0)' }}
              />
            </div>
          ))}
        </div>

        {/* رسمة الـ SVG التفاعلية في المنتصف */}
        <div
          ref={svgRef}
          className="my-8 grid h-[200px] place-items-center rounded-2xl border border-line bg-bg/80 p-5 text-fg shadow-inner"
        >
          {story.visual}
        </div>
      </div>

      {/* النصوص مع انتقال الـ mask (yPercent) */}
      <div className="h-[120px] overflow-hidden">
        <div ref={textRef} className="flex flex-col justify-end">
          <span className="chip !py-0.5 !text-[11.5px] border-accent/40 bg-accent/10 font-semibold text-accent w-max">
            {story.tag}
          </span>
          <h3 className="mt-2.5 text-[20px] font-bold leading-tight">
            {story.title}
          </h3>
          <p className="mt-2 text-[13.5px] leading-6 text-muted">
            {story.text}
          </p>
        </div>
      </div>
    </div>
  );
}
