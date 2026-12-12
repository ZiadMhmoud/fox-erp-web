'use client';

import { useRef, useEffect } from 'react';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MOTION, MQ } from '@/lib/motion';
import Reveal from '@/components/motion/Reveal';

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

/**
 * دالة لتحديد فئة الـ chip بألوان الـ tokens لكل نوع:
 * - الأحدث: var(--accent)
 * - ميزات: var(--accent-2)
 * - إصلاحات: var(--ok)
 * - أداء: var(--violet)
 */
const getTagClasses = (tag) => {
  switch (tag) {
    case 'الأحدث':
      return 'border-accent/50 bg-accent/15 text-accent shadow-[0_0_10px_var(--accent)/25]';
    case 'ميزات':
      return 'border-accent-2/50 bg-accent-2/15 text-accent-2';
    case 'إصلاحات':
      return 'border-ok/50 bg-ok/15 text-ok';
    case 'أداء':
      return 'border-violet/50 bg-violet/15 text-violet';
    default:
      return 'border-line-2 bg-fg/5 text-muted';
  }
};

/**
 * ReleaseTimeline:
 * 2) مسار عمودي تفاعلي بـ DrawSVG مع نقطة مضيئة بتمشي عليه عبر MotionPath متزامنة 1:1
 * 3) الـ chips ملونة بـ tokens وتعمل pop لما النقطة توصلها
 * 4) بنود التحديث بتدخل بقناع سطر بسطر
 * 5) تخفيف الحركة في الإصدارات القديمة لحماية الأداء
 */
export default function ReleaseTimeline({ releases = [] }) {
  const root = useRef(null);
  const trackRef = useRef(null);
  const versionDisplayRef = useRef(null);
  const dateDisplayRef = useRef(null);
  const tagDisplayRef = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      const trackEl = trackRef.current;
      if (!el || !trackEl) return;
      ready(el);

      const basePath = trackEl.querySelector('[data-base-path]');
      const trailPath = trackEl.querySelector('[data-trail-path]');
      const glowDot = trackEl.querySelector('[data-motion-dot]');
      const items = gsap.utils.toArray('[data-release-item]', el);
      const dots = gsap.utils.toArray('[data-dot]', el);
      const chips = gsap.utils.toArray('[data-tag-chip]', el);
      const displayEl = versionDisplayRef.current;
      const dateEl = dateDisplayRef.current;
      const tagEl = tagDisplayRef.current;

      // عند تفضيل تقليل الحركة: كل شيء يظهر فوراً وبدون تأخير
      if (!c.full) {
        if (trailPath) gsap.set(trailPath, { drawSVG: '100%' });
        if (glowDot) gsap.set(glowDot, { autoAlpha: 0 });
        dots.forEach((d) => d.setAttribute('data-on', ''));
        items.forEach((it) => it.setAttribute('data-active', ''));
        if (displayEl && releases[0]) displayEl.textContent = `v${releases[0].v}`;
        return;
      }

      // 2) مسار متزامن 1:1 بـ DrawSVG و MotionPath
      if (basePath && trailPath && glowDot) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackEl,
            start: 'top 65%',
            end: 'bottom 65%',
            scrub: MOTION.story.scrub,
          },
        });

        tl.fromTo(
          trailPath,
          { drawSVG: '0%' },
          { drawSVG: '100%', ease: 'none' },
          0,
        ).to(
          glowDot,
          {
            motionPath: {
              path: basePath,
              align: basePath,
              alignOrigin: [0.5, 0.5],
            },
            ease: 'none',
          },
          0,
        );
      }

      let activeIdx = 0;
      const setVersion = (idx, direction = 1) => {
        if (idx === activeIdx || idx < 0 || idx >= releases.length) return;
        activeIdx = idx;
        const rel = releases[idx];

        if (dateEl) dateEl.textContent = rel.date;
        if (tagEl) {
          tagEl.textContent = rel.tag;
          tagEl.className = `chip transition-colors ${getTagClasses(rel.tag)}`;
        }

        if (!displayEl) return;

        const outY = direction > 0 ? -100 : 100;
        const inY = direction > 0 ? 100 : -100;

        gsap
          .timeline({ overwrite: 'auto' })
          .to(displayEl, {
            yPercent: outY,
            duration: MOTION.dur.ui * 0.6,
            ease: 'power2.in',
            onComplete: () => {
              displayEl.textContent = `v${rel.v}`;
              gsap.set(displayEl, { yPercent: inY });
            },
          })
          .to(displayEl, {
            yPercent: 0,
            duration: MOTION.dur.ui * 0.8,
            ease: MOTION.ease.out,
          });
      };

      // مراقبة كل إصدار عند وصول النقطة إليه
      items.forEach((item, i) => {
        const dot = dots[i];
        const chip = chips[i];
        const isRecent = i <= 1; // الإصدارات الأحدث فقط تأخذ أنيميشن كامل وتأثيرات مشعة

        ScrollTrigger.create({
          trigger: item,
          start: 'top 65%',
          onEnter: () => {
            if (dot) dot.setAttribute('data-on', '');
            item.setAttribute('data-active', '');
            setVersion(i, 1);

            // 3) pop للـ chip عند تفعيل النقطة
            if (chip) {
              gsap.fromTo(
                chip,
                { scale: isRecent ? 0.6 : 0.85, opacity: 0 },
                {
                  scale: 1,
                  opacity: 1,
                  duration: MOTION.releases.popDur,
                  ease: MOTION.ease.pop,
                  overwrite: 'auto',
                },
              );
            }
          },
          onLeaveBack: () => {
            if (dot) dot.removeAttribute('data-on');
            item.removeAttribute('data-active');
            if (i > 0) {
              setVersion(i - 1, -1);
            } else {
              setVersion(0, -1);
            }
          },
        });
      });
    },
    root,
    [releases],
  );

  // تحديث ScrollTrigger عند تحميل الخطوط وتغيير الحجم لمنع أي قفزة في التزامن
  useEffect(() => {
    const handleRefresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(handleRefresh);
    window.addEventListener('resize', handleRefresh);
    return () => window.removeEventListener('resize', handleRefresh);
  }, []);

  return (
    <div ref={root} data-m="" className="grid gap-12 lg:grid-cols-[280px_1fr] lg:gap-16">
      {/* ═══ العمود الجانبي الثابت على الديسكتوب (Sticky Giant Version) ═══ */}
      <aside className="hidden lg:block">
        <div className="sticky top-32 space-y-4">
          <span className="eyebrow block" dir="ltr">
            / RELEASE OVERVIEW
          </span>
          <div className="h-[72px] overflow-hidden leading-none">
            <div
              ref={versionDisplayRef}
              dir="ltr"
              className="whitespace-nowrap font-mono text-[56px] font-extrabold tracking-tight text-accent select-none"
            >
              v{releases[0]?.v}
            </div>
          </div>
          <p ref={dateDisplayRef} className="text-[14px] text-muted">
            {releases[0]?.date}
          </p>
          <div className="border-t border-line pt-4">
            <span
              ref={tagDisplayRef}
              className={`chip font-semibold ${getTagClasses(releases[0]?.tag)}`}
            >
              {releases[0]?.tag}
            </span>
          </div>
        </div>
      </aside>

      {/* ═══ الـ Timeline العمودي ═══ */}
      <div
        ref={trackRef}
        data-timeline-track
        className="relative max-w-3xl space-y-14"
      >
        {/* 2) مسار SVG رأسي مع نقطة مضيئة بتمشي عليه بـ MotionPath متزامنة 1:1 مع رسم الخط */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-[11px] w-6 -translate-x-1/2 overflow-visible"
        >
          <svg
            viewBox="0 0 24 1000"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
            fill="none"
          >
            <path
              data-base-path
              d="M 12 0 L 12 1000"
              stroke="var(--line-2)"
              strokeWidth="2"
            />
            <path
              data-trail-path
              d="M 12 0 L 12 1000"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* النقطة المضيئة التي تتحرك عبر MotionPath */}
          <span
            data-motion-dot
            className="absolute start-0 top-0 grid h-5 w-5 place-items-center rounded-full bg-accent shadow-[0_0_14px_var(--accent)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-on-accent" />
          </span>
        </div>

        {releases.map((r, i) => {
          const isRecent = i <= 1; // 5) تمييز الأحدث وتخفيف الحركة عن القديم

          return (
            <article
              key={r.v}
              data-release-item
              data-version={r.v}
              className="group relative ps-12 transition-all duration-300"
            >
              {/* النقطة التفاعلية التي تضاء عند وصول المسار إليها */}
              <span
                data-dot
                className="absolute start-0 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-line-2 bg-bg transition-all duration-300 data-[on]:border-accent data-[on]:bg-accent/20 data-[on]:shadow-[0_0_12px_var(--accent)/40]"
              >
                <span className="h-2 w-2 rounded-full bg-faint transition-colors duration-300 group-data-[on]:bg-accent" />
              </span>

              {/* رأس كارت الإصدار */}
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2
                    className="font-mono text-[24px] font-bold sm:text-[28px] transition-colors group-data-[active]:text-accent"
                    dir="ltr"
                  >
                    v{r.v}
                  </h2>

                  {/* 3) الـ chip ملونة بلون الـ token المخصص ونوع الإصدار */}
                  <span
                    data-tag-chip
                    className={`chip font-semibold transition-transform ${getTagClasses(r.tag)}`}
                  >
                    {r.tag}
                  </span>

                  <time className="text-[13px] text-faint">{r.date}</time>
                </div>

                {/* 4) بنود التحديث تظهر متتابعة عبر Reveal stagger بقناع ناعم */}
                <Reveal
                  as="ul"
                  stagger={isRecent ? MOTION.stagger.base : MOTION.stagger.tight}
                  className={`card mt-4 space-y-3 p-6 transition-all duration-300 ${
                    isRecent
                      ? 'group-data-[active]:border-accent/40 group-data-[active]:shadow-sm'
                      : ''
                  }`}
                >
                  {r.items.map((it) => (
                    <li
                      key={it}
                      className="flex gap-3 text-[15px] leading-7 text-muted transition-colors group-data-[active]:text-fg"
                    >
                      <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{it}</span>
                    </li>
                  ))}
                </Reveal>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
