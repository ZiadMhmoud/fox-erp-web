'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { MOTION, inlineSign } from '@/lib/motion';

/**
 * PinnedStory: مكوّن عام لسرد القصص المثبّتة (pinned storytelling)
 * يدعم:
 * - وضعين: أفقي (horizontal) وعمودي (vertical)
 * - Pin + scrub على الديسكتوب، وتفعيل عند دخول الشاشة على الموبايل
 * - إدارة الخطوة النشطة، شريط التقدّم، والعدّاد (01/04)
 * - تشغيل وعكس الـ timelines لكل خطوة
 * - التبديل التفاعلي عبر data-active مع أصناف Tailwind data-[active]:
 * - احترام reduced-motion (reduce) بعرض كل المحتوى جاهز وبدون حركة
 */
export default function PinnedStory({
  steps = [],
  mode = 'horizontal',
  orientation,
  id,
  className = '',
  viewClassName = '',
  trackClassName = '',
  panelClassName = '',
  eyebrow,
  title,
  header,
  renderHeader,
  renderTab,
  renderItem,
  createTimeline,
  onStepChange,
  line = false,
  children,
}) {
  const root = useRef(null);
  const view = useRef(null);
  const track = useRef(null);

  const activeMode = orientation || mode || 'horizontal';
  const isVertical = activeMode === 'vertical';
  const totalCount = steps.length;
  const totalStr = String(totalCount).padStart(2, '0');

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;

      const panels = gsap.utils.toArray('[data-panel]', el);
      const stepTabs = gsap.utils.toArray('[data-step-tab]', el);
      const num = el.querySelector('[data-count]');
      const prog = el.querySelector('[data-prog]');
      const sign = inlineSign();

      ready(el);

      // خط رأسي اختياري (line): بيترسم مع التقدّم، وكل عقدة بتنوّر لما الخط يوصلها
      const vline = el.querySelector('[data-vline]');
      const nodes = gsap.utils.toArray('[data-vnode]', el);
      const setLine = (p) => {
        if (!vline) return;
        gsap.set(vline, { scaleY: p });
        nodes.forEach((n, k) => n.toggleAttribute('data-lit', p >= (k + 0.5) / nodes.length));
      };

      // وضع تقليل الحركة: عرض كامل المحتوى دون تأخير أو حركة
      if (!c.full) {
        setLine(1);
        panels.forEach((p) => {
          p.setAttribute('data-active', '');
          gsap.set(p, { opacity: 1, scale: 1 });
          p.querySelectorAll('[data-draw]').forEach((d) => (d.style.strokeDashoffset = '0'));
          p.querySelectorAll('[data-pop]').forEach((d) => (d.style.transform = 'none'));
          p.querySelectorAll('[data-fade]').forEach((d) => (d.style.opacity = '1'));
        });
        if (prog) gsap.set(prog, { scaleX: 1, scaleY: 1 });
        return;
      }

      // إعداد timelines لكل خطوة
      const tls = panels.map((p, i) => {
        if (typeof createTimeline === 'function') {
          return createTimeline(p, i, gsap);
        }
        const step = steps[i];
        if (typeof step?.createTimeline === 'function') {
          return step.createTimeline(p, gsap);
        }

        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
        const drawEls = p.querySelectorAll('[data-draw]');
        const popEls = p.querySelectorAll('[data-pop]');
        const fadeEls = p.querySelectorAll('[data-fade]');

        if (drawEls.length) {
          tl.from(drawEls, {
            strokeDashoffset: 1,
            duration: MOTION.story.drawDur,
            stagger: MOTION.story.drawStagger,
          });
        }
        if (popEls.length) {
          tl.from(
            popEls,
            {
              scale: 0,
              duration: MOTION.story.popDur,
              stagger: MOTION.story.popStagger,
              ease: 'back.out(2)',
            },
            MOTION.story.popDelay,
          );
        }
        if (fadeEls.length) {
          tl.from(
            fadeEls,
            {
              opacity: 0,
              duration: MOTION.story.fadeDur,
            },
            MOTION.story.fadeDelay,
          );
        }
        tl.progress(0);
        return tl;
      });

      let active = -1;
      const show = (i) => {
        if (i === active || i < 0 || i >= panels.length) return;
        if (active >= 0 && tls[active]) tls[active].reverse();
        active = i;
        if (tls[i]) tls[i].play();
        if (num) num.textContent = String(i + 1).padStart(2, '0');

        // تمييز الكروت بالشفافية والحجم
        gsap.to(panels, {
          opacity: (k) => (k === i ? 1 : MOTION.story.cardDimOpacity),
          scale: (k) => (k === i ? 1 : MOTION.story.cardScale),
          duration: MOTION.story.stepDur,
          overwrite: 'auto',
        });

        // تحديث data-active للكروت
        panels.forEach((p, k) => {
          if (k === i) {
            p.setAttribute('data-active', '');
          } else {
            p.removeAttribute('data-active');
          }
        });

        // تحديث شريط التابات النشطة باستخدام data-active
        stepTabs.forEach((tab, k) => {
          if (k === i) {
            tab.setAttribute('data-active', '');
          } else {
            tab.removeAttribute('data-active');
          }
        });

        onStepChange?.(i);
      };

      // على الديسكتوب: Pin + Scrub
      if (c.full && c.desktop) {
        if (isVertical) {
          show(0);
          const vertDist = () => Math.max(0, track.current.scrollHeight - view.current.clientHeight);
          const totalScroll = () =>
            Math.max(vertDist(), panels.length * MOTION.story.verticalPinPerStep);

          gsap.to(track.current, {
            y: () => (vertDist() > 0 ? -vertDist() : 0),
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              pin: true,
              scrub: MOTION.story.scrub,
              start: 'top top',
              end: () => `+=${totalScroll()}`,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                if (prog) gsap.set(prog, { scaleX: s.progress });
                setLine(s.progress);
                const idx = Math.min(panels.length - 1, Math.round(s.progress * (panels.length - 1)));
                show(idx);
              },
            },
          });
        } else {
          view.current.style.overflowX = 'hidden';
          show(0);

          // الـ track بيبدأ بعد padding-inline-start بتاع الـ view، فلازم يتحسب وإلا آخر لوحة بتفضل مقصوصة عند حافة الشاشة
          const dist = () => track.current.scrollWidth + (parseFloat(getComputedStyle(view.current).paddingInlineStart) || 0) - view.current.clientWidth;
          gsap.to(track.current, {
            x: () => sign * dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              pin: true,
              scrub: MOTION.story.scrub,
              start: 'top top',
              end: () => `+=${dist()}`,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                if (prog) gsap.set(prog, { scaleX: s.progress });
                const idx = Math.min(panels.length - 1, Math.round(s.progress * (panels.length - 1)));
                show(idx);
              },
            },
          });

          const v = view.current;
          return () => {
            if (v) v.style.overflowX = '';
          };
        }
      }

      // على الموبايل أو شاشات اللمس: بدون Pin، كل خطوة تشتغل عند دخولها الشاشة
      if (c.full && !c.desktop) {
        if (vline) ScrollTrigger.create({ trigger: view.current, start: 'top 70%', end: 'bottom 70%', onUpdate: (s) => setLine(s.progress) });
        panels.forEach((p, i) => {
          ScrollTrigger.create({
            trigger: p,
            start: MOTION.story.mobileStart,
            onEnter: () => {
              show(i);
              tls[i]?.play();
            },
            onLeaveBack: () => {
              tls[i]?.reverse();
              if (i > 0) show(i - 1);
            },
          });
        });
      }
    },
    root,
    [activeMode, totalCount],
  );

  const sectionClasses = `relative border-y border-line bg-bg-2 py-20 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0 ${className}`;

  const viewClasses = isVertical
    ? `container-x overflow-hidden lg:h-[56vh] lg:min-h-[420px] ${viewClassName}`
    : `overflow-x-auto px-5 lg:px-0 lg:ps-[max(40px,calc((100vw-1360px)/2+40px))] ${viewClassName}`;

  const trackClasses = isVertical
    ? `flex flex-col gap-6 lg:gap-8 ${trackClassName}`
    : `flex flex-col gap-6 lg:w-max lg:flex-row lg:gap-8 lg:pe-[10vw] ${trackClassName}`;

  const defaultPanelClasses = isVertical
    ? 'card grid shrink-0 gap-6 overflow-hidden p-7 lg:h-[56vh] lg:min-h-[420px] lg:w-full lg:grid-cols-[1fr_1.1fr] lg:p-10 transition-all duration-300 data-[active]:!border-line-2'
    : 'card grid shrink-0 gap-6 overflow-hidden p-7 lg:h-[56vh] lg:min-h-[420px] lg:w-[min(64vw,880px)] lg:grid-cols-[1fr_1.1fr] lg:p-10 data-[active]:!border-line-2';

  return (
    <section ref={root} id={id} data-m="" className={sectionClasses}>
      {renderHeader ? (
        renderHeader({ total: totalCount, totalStr })
      ) : header ? (
        header
      ) : (eyebrow || title) ? (
        <div className="container-x mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h2 className="mt-2 text-[32px] font-bold leading-tight sm:text-[46px]">{title}</h2>}
          </div>
          <div className="hidden text-end lg:block" dir="ltr">
            <div className="font-mono text-[52px] font-bold leading-none">
              <span data-count>01</span>
              <span className="text-faint">/{totalStr}</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* شريط خطوات تفاعلي بـ pills وخط تقدّم */}
      {totalCount > 0 && (
        <div className="container-x mb-6 hidden lg:block">
          <div className="mb-4 flex flex-wrap gap-3">
            {steps.map((step, idx) =>
              renderTab ? (
                renderTab(step, idx, { isActive: idx === 0 })
              ) : (
                <div
                  key={step.no || idx}
                  data-step-tab
                  data-active={idx === 0 ? '' : undefined}
                  className="chip cursor-default border-line-2 text-muted transition-all duration-300 data-[active]:!border-accent data-[active]:bg-accent data-[active]:!text-on-accent data-[active]:font-semibold"
                >
                  <span className="font-mono text-[12px]">{step.no || `0${idx + 1}`}</span>
                  <span>{step.tag || step.title}</span>
                </div>
              )
            )}
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-line-2">
            <div data-prog className="h-full origin-right bg-accent" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      )}

      <div ref={view} className={`${viewClasses}${line ? ' relative' : ''}`}>
        {line && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-0 z-10 w-3">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line-2" />
            <div data-vline className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-accent" style={{ transform: 'scaleY(0)' }} />
            {steps.map((s, i) => (
              <span
                key={s.no || i}
                data-vnode
                className="absolute left-0 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-line-2 bg-bg transition-colors duration-300 data-[lit]:border-accent data-[lit]:bg-accent"
                style={{ top: `${((i + 0.5) / steps.length) * 100}%` }}
              />
            ))}
          </div>
        )}
        <div ref={track} className={trackClasses}>
          {typeof children === 'function'
            ? children({ steps, isVertical })
            : children
            ? children
            : steps.map((step, i) =>
                renderItem ? (
                  renderItem(step, i, { isActive: i === 0 })
                ) : (
                  <article
                    key={step.no || i}
                    data-panel
                    data-active={i === 0 ? '' : undefined}
                    className={`${defaultPanelClasses} ${panelClassName} ${step.className || ''}`}
                  >
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          {step.no && <span className="font-mono text-[14px] text-accent">{step.no}</span>}
                          {step.tag && <span className="chip !text-[12px] !py-0.5">{step.tag}</span>}
                        </div>
                        {step.title && <h3 className="mt-4 text-[26px] font-bold leading-tight lg:text-[34px]">{step.title}</h3>}
                        {step.text && <p className="mt-4 max-w-sm text-[15px] leading-8 text-muted">{step.text}</p>}
                      </div>
                      {step.kpi && (
                        <div className="mt-6 border-t border-line pt-4">
                          <div className="text-[38px] font-bold leading-none text-accent-2" dir="ltr">
                            {step.kpi[0]}
                          </div>
                          <div className="mt-1 text-[13px] text-muted">{step.kpi[1]}</div>
                        </div>
                      )}
                    </div>
                    {/* خلفية اللوحة مصبوغة بلمسة برتقالي خفيفة: الرسم يبان بدل ما يضيع في أسود/أبيض سادة */}
                    <div className="grid min-h-[220px] place-items-center rounded-xl border border-line bg-[color-mix(in_srgb,var(--accent)_7%,var(--surface-2))] p-5 text-fg">
                      {step.visual || step.content}
                    </div>
                  </article>
                )
              )}
        </div>
      </div>
    </section>
  );
}
