'use client';

import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Icon from '@/components/ui/Icon';

/**
 * DocsNav: فهرس جانبي تفاعلي مع Scroll-spy وشريط تقدّم القراءة
 * - مؤشر منزلق (sliding indicator) على border-s
 * - تمييز الرابط النشط بـ accent color و aria-current="true"
 * - شريط تقدّم رفيع يقيس نسبة قراءة صفحة التوثيق
 * - تكامل مع Lenis مع احترام scroll-mt-28
 * - دعم كامل لـ Reduced Motion وإمكانية الوصول
 */
export default function DocsNav({ items = [] }) {
  const root = useRef(null);
  const progRef = useRef(null);
  const indicatorRef = useRef(null);
  const [activeId, setActiveId] = useState(items[0]?.id || '');

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);

      const navLinks = el.querySelectorAll('[data-doc-link]');
      const sections = items
        .map((d) => document.getElementById(d.id))
        .filter(Boolean);

      if (!sections.length) return;

      const updateIndicator = (idx, animated = true) => {
        const link = navLinks[idx];
        if (!link || !indicatorRef.current) return;
        const top = link.offsetTop;
        const height = link.offsetHeight;

        if (c.full && animated) {
          gsap.to(indicatorRef.current, {
            y: top,
            height,
            duration: MOTION.dur.ui,
            ease: MOTION.ease.out,
            overwrite: 'auto',
          });
        } else {
          gsap.set(indicatorRef.current, { y: top, height });
        }
      };

      // إعداد ScrollTrigger لكل قسم من أقسام التوثيق
      sections.forEach((sec, idx) => {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 35%',
          end: 'bottom 35%',
          onEnter: () => {
            setActiveId(items[idx].id);
            updateIndicator(idx, c.full);
          },
          onEnterBack: () => {
            setActiveId(items[idx].id);
            updateIndicator(idx, c.full);
          },
        });
      });

      // شريط تقدّم قراءة الصفحة
      const contentEl = document.querySelector('[data-docs-content]');
      if (progRef.current && contentEl) {
        if (!c.full) {
          gsap.set(progRef.current, { scaleY: 1 });
        } else {
          gsap.fromTo(
            progRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: contentEl,
                start: 'top 28%',
                end: 'bottom 85%',
                scrub: true,
              },
            },
          );
        }
      }

      // تحديد الموضع الابتدائي
      const initialIdx = items.findIndex((d) => d.id === activeId);
      updateIndicator(initialIdx >= 0 ? initialIdx : 0, false);
    },
    root,
    [items],
  );

  const handleClick = (e, id) => {
    const target = document.getElementById(id);
    if (!target) return;

    if (typeof window !== 'undefined' && window.__lenis) {
      e.preventDefault();
      // 112px يطابق scroll-mt-28 (28 * 4px)
      window.__lenis.scrollTo(target, { offset: -112 });
      setActiveId(id);
    }
  };

  return (
    <nav
      ref={root}
      data-m=""
      aria-label="فهرس التوثيق"
      className="sticky top-28 space-y-1 ps-4"
    >
      {/* خط الأساس مع شريط تقدّم القراءة الرفيع */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 start-0 w-[2px] overflow-hidden rounded-full bg-line"
      >
        <div
          ref={progRef}
          className="h-full w-full origin-top bg-accent"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      {/* المؤشر المنزلق النشط بجانب الرابط الحالي */}
      <div
        ref={indicatorRef}
        aria-hidden="true"
        className="pointer-events-none absolute start-0 w-[2px] rounded-full bg-accent shadow-[0_0_8px_var(--accent)]"
        style={{ height: '36px', transform: 'translateY(0)' }}
      />

      {/* عدّاد القسم الحالي */}
      <div className="mb-2 flex items-center justify-between px-3 text-[12px] text-faint">
        <span>القطاع</span>
        <span dir="ltr" className="font-mono text-accent">
          {String(Math.max(0, items.findIndex((d) => d.id === activeId)) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
      </div>

      {items.map((d, idx) => {
        const isActive = activeId === d.id;
        return (
          <a
            key={d.id}
            data-doc-link
            href={`#${d.id}`}
            onClick={(e) => handleClick(e, d.id)}
            data-active={isActive ? '' : undefined}
            aria-current={isActive ? 'true' : undefined}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] transition-colors hover:bg-fg/5 hover:text-fg text-muted data-[active]:bg-accent/10 data-[active]:font-semibold data-[active]:text-accent"
          >
            {d.icon && (
              <Icon
                name={d.icon}
                size={16}
                className="shrink-0 transition-opacity"
              />
            )}
            <span className="truncate">{d.title}</span>
          </a>
        );
      })}
    </nav>
  );
}
