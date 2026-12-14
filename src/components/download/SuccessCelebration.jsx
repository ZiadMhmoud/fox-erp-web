'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import Confetti from '@/components/motion/Confetti';
import Magnetic from '@/components/motion/Magnetic';
import Icon from '@/components/ui/Icon';

gsap.registerPlugin(SplitText, DrawSVGPlugin);

const ACTIVATION_STEPS = [
  {
    no: '01',
    tag: 'تثبيت',
    title: 'شغّل ملف التثبيت',
    text: 'افتح الملف المحمّل وثبّت Fox على جهازك في أقل من دقيقة.',
  },
  {
    no: '02',
    tag: 'ترخيص',
    title: 'انسخ مفتاح الترخيص',
    text: 'ادخل لحسابك وانسخ المفتاح من صفحة التراخيص الخاصة بك.',
  },
  {
    no: '03',
    tag: 'تفعيل',
    title: 'ألصق المفتاح وابدأ',
    text: 'ألصق المفتاح داخل التطبيق، واستمتع بتجربة كاملة حتى بدون إنترنت.',
  },
];

/**
 * SuccessCelebration:
 * 1) سلسلة واحدة منظمة في timeline واحد (الدائرة -> الحلقة -> العلامة -> العنوان بقناع -> الخطوات -> الأزرار).
 * 2) الـ Confetti مرة واحدة ومحمية بـ sessionStorage.
 * 3) كل خطوة تدخل تُرسم علامتها بـ DrawSVG، وأول زرار ياخد نبضة خفيفة تلفت النظر.
 * 4) بدون أرقام أو نصوص تحميل وهمية.
 */
export default function SuccessCelebration({ platform = 'Windows' }) {
  const root = useRef(null);
  const started = useRef(false);
  const [dl, setDl] = useState({ state: 'checking' });

  // التحميل الفعلي: نتأكد الأول إن الملف متاح (من غير تسجيل)، وبعدين iframe مخفي بيبدأ التنزيل من /api/download
  // (اللي بيطلب JWT صالح ومستخدم مؤكّد، وبيسجّل التنزيل في MongoDB وقت التسليم).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = `/api/download?platform=${encodeURIComponent(platform)}`;
    fetch(`${url}&check=1`)
      .then((r) => r.json())
      .then((j) => {
        if (!j.ok) return setDl({ state: 'error', msg: j.error || 'التحميل مش متاح دلوقتي' });
        // رابط عادي بدل iframe: الـ CSP (frame-src 'self') كانت هتمنع التحويل لرابط تخزين خارجي
        const a = document.createElement('a');
        a.href = url;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setDl({ state: 'ok', url });
      })
      .catch(() => setDl({ state: 'error', msg: 'مفيش اتصال بالسيرفر' }));
  }, [platform]);

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;

      const q = (s) => el.querySelector(s);
      const ring = q('[data-ring]');
      const tick = q('[data-tick]');
      const disc = q('[data-disc]');
      const title = q('[data-title]');
      const text = q('[data-fade]');
      const steps = gsap.utils.toArray('[data-step]', el);
      const marks = gsap.utils.toArray('[data-mark]', el);
      const actions = q('[data-actions]');
      const pulse = q('[data-pulse]');
      const k = MOTION.celebration;

      ready(title, text, steps, actions);

      // وضع تقليل الحركة: كل شيء يظهر فوراً بدون تأخير أو نبض
      if (!c.full) {
        if (ring) gsap.set(ring, { drawSVG: '100%' });
        if (tick) gsap.set(tick, { drawSVG: '100%' });
        marks.forEach((m) => gsap.set(m, { drawSVG: '100%' }));
        return;
      }

      const split = SplitText.create(title, { type: 'lines', mask: 'lines' });
      const tl = gsap.timeline();

      // 1. الدائرة (القرص الإشعاعي)
      tl.fromTo(
        disc,
        { scale: 0.5, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: k.discDur, ease: MOTION.ease.pop },
        0,
      )
        // 2. الحلقة الدائرية بـ DrawSVG
        .fromTo(
          ring,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: k.ringDur, ease: MOTION.ease.inOut },
          k.ringStart,
        )
        // 3. علامة الصح الكبيرة بـ DrawSVG
        .fromTo(
          tick,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: k.tickDur, ease: MOTION.ease.out },
          k.tickStart,
        )
        // 4. العنوان ينكشف من القناع والوصف يظهر
        .from(
          split.lines,
          { yPercent: 115, duration: MOTION.dur.fast, ease: MOTION.ease.out },
          k.titleDelay,
        )
        .from(
          text,
          { autoAlpha: 0, y: MOTION.dist.sm, duration: MOTION.dur.fast },
          '<0.12',
        );

      // 5. خطوات التفعيل واحدة واحدة، وكل خطوة تُرسم علامتها فور دخولها
      steps.forEach((step, i) => {
        const mark = marks[i];

        tl.from(
          step,
          {
            autoAlpha: 0,
            y: k.stepY,
            duration: k.stepDur,
            ease: MOTION.ease.out,
          },
          i === 0 ? '>0.1' : '>-0.25',
        );

        if (mark) {
          tl.fromTo(
            mark,
            { drawSVG: '0%' },
            { drawSVG: '100%', duration: k.markDur, ease: MOTION.ease.out },
            '<0.1',
          );
        }
      });

      // 6. الأزرار مربوطة مباشرة بنهاية الخطوات في الـ timeline (مش برقم ثابت)
      tl.from(
        actions,
        { autoAlpha: 0, y: MOTION.dist.sm, duration: MOTION.dur.fast, ease: MOTION.ease.out },
        '>-0.08',
      )
        // 7. نبضة خفيفة تلفت النظر لأول زرار (دليل البدء السريع)
        .fromTo(
          pulse,
          { scale: 1, autoAlpha: k.pulseAlpha },
          {
            scale: k.pulseScale,
            autoAlpha: 0,
            duration: k.pulseDur,
            ease: MOTION.ease.out,
          },
          '>-0.1',
        );
    },
    root,
    [],
  );

  return (
    <div ref={root} className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
      {/* 2) الـ Confetti مرة واحدة فقط ومحمية بـ sessionStorage وتتوقف مع reduce */}
      <Confetti />

      {/* 1) القرص والحلقة وعلامة الصح في بداية الـ timeline */}
      <div
        data-disc
        className="relative grid h-36 w-36 place-items-center rounded-full"
        style={{ background: 'radial-gradient(circle, rgb(240 194 75 / .18), transparent 70%)' }}
      >
        <svg
          viewBox="0 0 100 100"
          className="h-28 w-28"
          fill="none"
          stroke="var(--ok)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle data-ring cx="50" cy="50" r="42" />
          <path data-tick d="M30 52l14 14 27-30" />
        </svg>
      </div>

      {/* العنوان والوصف بقناع */}
      <h1 data-title data-m="" className="mt-8 text-[34px] font-bold sm:text-[44px]">
        تمام، دلوقتي ثبّت وفعّل
      </h1>
      <p data-fade data-m="" className="mt-3 max-w-md text-[16px] leading-8 text-muted">
        بعد التثبيت فعّل التطبيق بمفتاح الترخيص من حسابك.
      </p>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-[14px] text-muted">
        {dl.state === 'ok' && <>تحميل نسخة {platform} بدأ. لو ما بدأش، <a href={dl.url} className="font-semibold text-accent-2 underline-offset-4 hover:underline">اضغط هنا</a>.</>}
        {dl.state === 'error' && <span className="text-err">{dl.msg}</span>}
      </p>

      {/* 3) خطوات "بعد التحميل" الثلاثة، وكل خطوة علامتها بتترسم وهي بتدخل */}
      <div className="mt-10 grid w-full gap-4 text-start sm:grid-cols-3">
        {ACTIVATION_STEPS.map((s) => (
          <div
            key={s.no}
            data-step
            data-m=""
            className="card flex flex-col justify-between p-5 transition-colors hover:border-line-2"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-bold text-accent">{s.no}</span>
                <span className="flex items-center gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="var(--ok)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path data-mark d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  <span className="chip !py-0.5 !text-[11px]">{s.tag}</span>
                </span>
              </div>
              <h3 className="mt-3 text-[16px] font-bold leading-tight">{s.title}</h3>
              <p className="mt-2 text-[13px] leading-6 text-muted">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* الأزرار مربوطة بنهاية الـ timeline ونبضة تلفت النظر للزرار الأول */}
      <div data-actions data-m="" className="mt-10 flex flex-wrap justify-center gap-3">
        <Magnetic>
          <span className="relative inline-block">
            <Link href="/docs" className="btn btn-primary">
              <Icon name="book" size={18} /> دليل البدء السريع
            </Link>
            <span
              data-pulse
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-accent opacity-0"
            />
          </span>
        </Magnetic>
        <Magnetic>
          <Link href="/profile" className="btn btn-ghost">
            حسابي وتراخيصي
          </Link>
        </Magnetic>
      </div>
    </div>
  );
}
