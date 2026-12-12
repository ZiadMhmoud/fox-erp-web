'use client';

import { useContext, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { gsap, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Logo from '@/components/ui/Logo';
import { AuthCtx } from '@/components/auth/AuthShell';

// دخول العناصر المعلّمة بالـ selector. عند الانتقال من صفحة دخول لصفحة دخول تانية العناصر اللي عليها data-keep
// (اللوجو، البريد، كلمة المرور، الزرار) ما بتعيدش الدخول من الصفر. كل مكوّن بيحرّك عناصره بس (الفورم جوا Suspense
// بيحرّك نفسه) عشان ما نغيّرش DOM لسه ما اتعملّوش hydrate.
export function useAuthEnter(root, selector, delay) {
  const prev = useContext(AuthCtx);
  const path = usePathname();
  // بتتحسب في أول render (قبل ما الغلاف يحدّث prev)، وبتثبت لو StrictMode شغّل الـ effect مرتين
  const again = useRef(prev.current !== null && prev.current !== path).current;

  useMotion(
    (c) => {
      if (!c.full) return;
      const items = gsap.utils.toArray(selector, root.current).filter((n) => !(again && n.hasAttribute('data-keep')));
      gsap.from(items, { autoAlpha: 0, y: MOTION.dist.sm, duration: MOTION.dur.fast, stagger: MOTION.stagger.tight, delay: again ? 0.05 : delay });
    },
    root,
    [],
  );
}

// محتوى كارت الدخول لكل صفحة (اللوجو والعنوان والوصف والفوتر). الفورم بيحرّك نفسه.
export default function AuthCard({ title, subtitle, footer, children }) {
  const root = useRef(null);
  useAuthEnter(root, '[data-in]', 0.25);

  return (
    <div ref={root}>
      <Link href="/" aria-label="الصفحة الرئيسية" className="mb-8 inline-block" data-in data-keep>
        <Logo />
      </Link>
      <h1 className="text-[28px] font-bold" data-in>{title}</h1>
      <p className="mt-2 text-[14.5px] leading-7 text-muted" data-in>{subtitle}</p>
      <div className="mt-7">{children}</div>
      {footer && <p className="mt-6 text-center text-[14px] text-muted" data-in>{footer}</p>}
    </div>
  );
}
