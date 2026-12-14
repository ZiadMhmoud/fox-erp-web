'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { gsap, ScrollTrigger, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import { NAV, CONTACT } from '@/lib/content';
import Logo from './ui/Logo';
import Magnetic from './motion/Magnetic';
import ThemeToggle from './ui/ThemeToggle';
import useMe from './auth/useMe';
import NavButtons from './ui/NavButtons';

// Header: يتقلّص بـ blur عند السكرول، يختفي عند النزول ويظهر عند الصعود،
// وقائمة ملء الشاشة بتنكشف بـ clip-path وروابطها بتطلع من mask بـ stagger.
export default function SiteHeader() {
  const ref = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);
  const me = useMe();
  const home = me?.role === 'admin' ? '/admin' : '/profile';
  // تنقّل كامل بعد الخروج: يمسح الـ Router Cache وحالة useMe
  const signOut = async () => {
    await fetch('/api/auth/sign-out', { method: 'POST' }).catch(() => {});
    window.location.href = '/';
  };

  useMotion(
    (c) => {
      const el = ref.current;
      let hidden = false;
      const setHidden = (v) => {
        if (v === hidden) return;
        hidden = v;
        gsap.to(el, { yPercent: v ? -110 : 0, duration: MOTION.dur.fast, ease: MOTION.ease.inOut, overwrite: 'auto' });
      };
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const y = self.scroll();
          el.toggleAttribute('data-scrolled', y > 8);
          if (c.full) setHidden(!open && self.direction === 1 && y > 260);
          else if (hidden) setHidden(false);
        },
      });
    },
    ref,
    [open],
  );

  // فتح/قفل القائمة: الـ overlay بيتحرك بـ clip-path، والروابط بتطلع من تحت (mask reveal)
  useMotion(
    (c) => {
      const el = menu.current;
      const words = el.querySelectorAll('[data-mw]');
      const extra = el.querySelectorAll('[data-me]');
      document.documentElement.classList.toggle('lenis-stopped', open);
      if (!c.full) {
        gsap.set(el, { clipPath: 'inset(0 0 0% 0)', visibility: open ? 'visible' : 'hidden' });
        return;
      }
      if (open) {
        gsap
          .timeline()
          .set(el, { visibility: 'visible' })
          .fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
          .fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' }, 0.35)
          .fromTo(extra, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.7);
      } else if (el.style.visibility === 'visible') {
        gsap
          .timeline()
          .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut' })
          .set(el, { visibility: 'hidden' });
      }
      return () => document.documentElement.classList.remove('lenis-stopped');
    },
    menu,
    [open],
  );

  return (
    <>
      <header ref={ref} style={{ viewTransitionName: 'site-header' }} className="m-header fixed inset-x-0 top-0 z-[60]">
        <div className="m-bar container-x flex h-[84px] items-center justify-between">
          <Link href="/" aria-label="Fox ERP، الصفحة الرئيسية" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-8 lg:flex">
            {NAV.slice(0, 5).map((l) => (
              <Link key={l.href} href={l.href} className="link-hover text-[14px] font-medium text-muted hover:text-fg">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="max-md:hidden"><NavButtons inline /></span>
            <ThemeToggle />
            {me ? (
              <Link href={home} aria-label={`حسابي: ${me.name}`} className="flex items-center gap-2.5 rounded-full border border-line-2 bg-bg/40 py-1 pe-3.5 ps-1 backdrop-blur transition-colors hover:border-accent">
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-accent text-[14px] font-bold text-on-accent">{[...me.name.trim()][0]}</span>
                <span className="max-w-[110px] truncate text-[13px] font-semibold max-sm:hidden">{me.name}</span>
              </Link>
            ) : (
              <Magnetic strength={0.25} className="max-sm:hidden">
                <Link href="/sign-up" className="btn btn-primary btn-sm">ابدأ مجانًا</Link>
              </Magnetic>
            )}
            <button
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
              className="btn btn-ghost btn-sm !gap-3 bg-bg/40 backdrop-blur"
            >
              <span>{open ? 'إغلاق' : 'القائمة'}</span>
              <span aria-hidden="true" className="relative block h-2.5 w-5">
                <i className={`absolute inset-x-0 h-px bg-current transition-transform duration-300 ${open ? 'top-1/2 rotate-45' : 'top-0'}`} />
                <i className={`absolute inset-x-0 h-px bg-current transition-transform duration-300 ${open ? 'top-1/2 -rotate-45' : 'bottom-0'}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" ref={menu} className="menu-overlay" aria-hidden={!open}>
        <div className="container-x flex h-full flex-col justify-center pt-24">
          <nav aria-label="قائمة ملء الشاشة" className="flex flex-col">
            {NAV.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="group mask-line border-b border-line py-2 sm:py-3"
              >
                <span data-mw className="flex items-baseline gap-5 text-[clamp(36px,7vw,92px)] font-bold leading-[1.15] transition-colors group-hover:text-accent">
                  <span className="font-mono text-[13px] font-normal text-faint" dir="ltr">0{i + 1}</span>
                  {l.label}
                </span>
              </Link>
            ))}
          </nav>
          <div data-me className="mt-10 flex flex-wrap items-center justify-between gap-4 text-[14px] text-muted">
            <span dir="ltr">{CONTACT.email}</span>
            <Link href={me ? home : '/sign-in'} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="text-fg underline-offset-4 hover:underline">
              {me ? `حسابي (${me.name})` : 'تسجيل الدخول'}
            </Link>
            {me && (
              <button type="button" tabIndex={open ? 0 : -1} onClick={signOut} className="text-fg underline-offset-4 hover:underline">
                تسجيل الخروج
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
