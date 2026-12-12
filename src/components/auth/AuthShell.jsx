'use client';

import { createContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import ThemeToggle from '@/components/ui/ThemeToggle';

const AmbientBg = dynamic(() => import('@/components/motion/AmbientBg'), { ssr: false });
const AuthSideStory = dynamic(() => import('@/components/auth/AuthSideStory'), { ssr: false });

// بيشيل المسار السابق جوا مجموعة (auth): AuthCard بيعرف منه إنه انتقال بين صفحات الدخول فميعيدش دخول الحقول المشتركة
export const AuthCtx = createContext({ current: null });

/**
 * AuthShell: غلاف صفحات الدخول، موجود في (auth)/layout.jsx فبيفضل مركّب أثناء التنقل بين sign-in و sign-up و verify-otp
 * (الكارت والخلفية ولوحة السرد ما بيعيدوش دخول). محتوى الكارت جاي من AuthCard لكل صفحة.
 * - ديسكتوب (lg+): عمودين (الكارت + لوحة السرد). موبايل: كارت متمركز.
 * - إيقاف التبديل التلقائي عند الكتابة في الفورم أو إخفاء التاب.
 */
export default function AuthShell({ children }) {
  const card = useRef(null);
  const prev = useRef(null);
  const path = usePathname();
  const [isTyping, setIsTyping] = useState(false);
  const typingTimer = useRef(null);

  // بعد ما أبناء الصفحة الجديدة يقروا prev (effects الأبناء بتشتغل قبل الأب)
  useEffect(() => {
    prev.current = path;
  }, [path]);

  useMotion(
    (c) => {
      const el = card.current;
      ready(el);
      if (!c.full) return;
      gsap.from(el, { autoAlpha: 0, scale: 0.94, y: MOTION.dist.md, duration: MOTION.dur.base, ease: MOTION.ease.soft });
    },
    card,
    [],
  );

  const handleFocus = () => setIsTyping(true);
  const handleBlur = (e) => {
    if (!card.current?.contains(e.relatedTarget)) {
      setIsTyping(false);
    }
  };
  const handleInput = () => {
    setIsTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      setIsTyping(false);
    }, 2500);
  };

  return (
    <AuthCtx.Provider value={prev}>
      <div className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-10">
        <AmbientBg />
        <ThemeToggle className="absolute end-5 top-5 z-20" />

        <div className="relative z-10 grid w-full max-w-[440px] items-stretch gap-8 lg:max-w-5xl lg:grid-cols-[1fr_1.1fr] lg:gap-10">
          {/* عمود الفورم */}
          <div
            ref={card}
            data-m=""
            onFocusCapture={handleFocus}
            onBlurCapture={handleBlur}
            onInputCapture={handleInput}
            className="card relative z-10 w-full bg-surface/80 p-8 backdrop-blur-xl sm:p-10"
          >
            {children}
          </div>

          {/* لوحة السرد الجانبية على الديسكتوب فقط */}
          <AuthSideStory isPaused={isTyping} />
        </div>
      </div>
    </AuthCtx.Provider>
  );
}
