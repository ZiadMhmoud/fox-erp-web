'use client';

import { useRef } from 'react';
import { gsap, useMotion } from '@/lib/gsap';

// شاشة افتتاحية سينمائية: عدّاد 0→100 + خط تقدّم + الستارة بتطلع لفوق. مرة واحدة في الجلسة (sessionStorage).
// بعد ما تخلص بتبعت event "fox:ready" اللي بيبدأ منه HeroScene. لو reduced-motion أو زيارة تانية: مفيش حاجة بتظهر.
export default function Preloader() {
  const ref = useRef(null);

  useMotion(
    (c) => {
      const html = document.documentElement;
      let fired = false;
      const fire = () => {
        if (fired) return;
        fired = true;
        window.dispatchEvent(new Event('fox:ready'));
      };
      const done = () => {
        html.removeAttribute('data-pre');
        try { sessionStorage.setItem('fox-pre', '1'); } catch {}
        fire();
      };
      if (html.dataset.pre !== 'busy') return;
      if (!c.full) return done();

      const el = ref.current;
      const num = el.querySelector('[data-num]');
      const o = { v: 0 };
      gsap
        .timeline({ onComplete: done })
        // مدة قصيرة (≈1.9s بدل 3s) والـ hero بيبدأ دخوله وقت ما الستارة بتطلع، عشان الـ LCP ما يستناش الـ preloader كله
        .to(o, { v: 100, duration: 1, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(o.v)).padStart(3, '0')) }, 0)
        .to(el.querySelector('[data-bar]'), { scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0)
        .from(el.querySelectorAll('[data-w]'), { yPercent: 110, duration: 0.6, stagger: 0.06, ease: 'expo.out' }, 0.05)
        .to(el.querySelectorAll('[data-w]'), { yPercent: -110, duration: 0.35, stagger: 0.03, ease: 'power3.in' }, 1)
        .to(el, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 1.15)
        .call(fire, null, 1.4);
    },
    ref,
    [],
  );

  return (
    <div ref={ref} aria-hidden="true" className="preloader place-items-center">
      <div className="w-full max-w-xl px-8 text-center">
        <div className="flex justify-center gap-1 text-[64px] font-bold leading-none sm:text-[96px]" dir="ltr">
          {['F', 'O', 'X'].map((ch) => (
            <span key={ch} className="mask-line"><span data-w className="inline-block">{ch}</span></span>
          ))}
        </div>
        <div className="mt-10 h-px w-full bg-line-2">
          <div data-bar className="h-full origin-right bg-accent" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="mt-4 flex justify-between font-mono text-[12px] text-muted" dir="ltr">
          <span>FOX ERP</span>
          <span data-num>000</span>
        </div>
      </div>
    </div>
  );
}
