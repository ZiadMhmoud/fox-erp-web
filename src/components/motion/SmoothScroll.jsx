'use client';

import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { MQ } from '@/lib/motion';

// Lenis متزامن مع ScrollTrigger. يُركّب في الصفحات التسويقية فقط (مش /admin ولا /profile).
// على اللمس Lenis بيسيب السكرول native، وعند reduced-motion مابيتفعّلش.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia(MQ.reduce).matches) return;
    let off = () => {};
    let dead = false;
    // lenis في chunk منفصل: مش بيدخل الـ critical path ولا الـ main thread وقت الـ hydration
    import('lenis').then(({ default: Lenis }) => {
      if (dead) return;
      const lenis = new Lenis({ anchors: true });
      window.__lenis = lenis;
      const tick = (t) => lenis.raf(t * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      off = () => {
        window.__lenis = null;
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
    return () => {
      dead = true;
      off();
    };
  }, []);
  return null;
}
