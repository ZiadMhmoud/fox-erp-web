// تسجيل GSAP مرة واحدة + hook موحد. يُستورد من Client Components فقط.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MOTION, MQ } from './motion';

gsap.registerPlugin(useGSAP, ScrollTrigger);

if (typeof window !== 'undefined' && !window.__gsapBooted) {
  window.__gsapBooted = true;
  gsap.defaults({ ease: MOTION.ease.out, duration: MOTION.dur.base });
  gsap.ticker.lagSmoothing(500, 33);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // الخطوط والصور بتغيّر الـ layout بعد الـ mount، فنعيد حساب مواضع الـ triggers
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });

  // إيقاف ticker عند إخفاء التاب لتوفير الـ CPU والبطارية ومنع تراكم الـ frames
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      gsap.ticker.sleep();
    } else {
      gsap.ticker.wake();
    }
  });
}

// يعلّم العناصر إن GSAP استلمها (CSS الـ failsafe بيرفع الإخفاء الافتراضي عنها، انظر globals.css)
export const ready = (...els) => els.flat().forEach((el) => el?.setAttribute('data-m-ready', ''));

/**
 * useGSAP + matchMedia. setup بيستلم الأعلام: { full, reduce, fine, desktop }.
 * مع reduce=true اتصرف بدون حركة (وناد ready(...)) عشان المحتوى ما يتخبّاش.
 * كل tween/ScrollTrigger يتعمل جوا setup بيتعمله revert/kill تلقائيًا.
 */
export function useMotion(setup, scope, dependencies = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => setup(ctx.conditions));
      return () => mm.revert();
    },
    { scope, dependencies },
  );
}

export { gsap, ScrollTrigger, useGSAP };
