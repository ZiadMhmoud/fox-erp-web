'use client';

import { useRef, useState, useEffect } from 'react';
import { gsap } from '@/lib/gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MOTION, MQ } from '@/lib/motion';
import { shake } from '@/lib/fx';
import Magnetic from '@/components/motion/Magnetic';

gsap.registerPlugin(DrawSVGPlugin);

/**
 * ContactForm:
 * 2) عند focus على الحقل، الخط تحته يترسم من البداية للنهاية (scaleX) واللابل يطلع لفوق.
 *    خطأ التحقق: shake للحقل وسطر الخطأ يظهر بقناع overflow-hidden.
 * 3) بعد الإرسال الناجح: الفورم يطوي نفسه (ارتفاع + opacity) وبطاقة شكر تظهر بعلامة صح مرسومة (DrawSVG).
 *    المحتوى لا يُمسح في حال فشل الإرسال.
 */
export default function ContactForm() {
  const containerRef = useRef(null);
  const formRef = useRef(null);
  const successRef = useRef(null);
  const errorMaskRef = useRef(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  // أنيميشن طي الفورم وظهور بطاقة الشكر ورسم علامة الصح بـ DrawSVG
  useEffect(() => {
    if (!sent) return;

    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
    const formEl = formRef.current;
    const succEl = successRef.current;

    if (!succEl) return;

    succEl.focus();

    const ring = succEl.querySelector('[data-ring]');
    const tick = succEl.querySelector('[data-tick]');
    const disc = succEl.querySelector('[data-disc]');
    const texts = gsap.utils.toArray('[data-fade]', succEl);

    if (isReduce) {
      if (formEl) formEl.style.display = 'none';
      gsap.set(succEl, { autoAlpha: 1, height: 'auto' });
      if (ring) gsap.set(ring, { drawSVG: '100%' });
      if (tick) gsap.set(tick, { drawSVG: '100%' });
      return;
    }

    const tl = gsap.timeline();

    // 1. الفورم يطوي نفسه (ارتفاع + opacity)
    if (formEl) {
      tl.to(formEl, {
        height: 0,
        opacity: 0,
        overflow: 'hidden',
        duration: MOTION.support.foldDur,
        ease: MOTION.ease.inOut,
        onComplete: () => {
          formEl.style.display = 'none';
        },
      });
    }

    // 2. بطاقة الشكر تظهر بسلاسة
    tl.fromTo(
      succEl,
      { autoAlpha: 0, y: 16, height: 0, overflow: 'hidden' },
      {
        autoAlpha: 1,
        y: 0,
        height: 'auto',
        duration: MOTION.support.foldDur,
        ease: MOTION.ease.out,
      },
      '-=0.15',
    )
      .fromTo(
        disc,
        { scale: 0.5, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: MOTION.dur.fast, ease: MOTION.ease.pop },
        '-=0.2',
      )
      // 3. رسم الحلقة وعلامة الصح بـ DrawSVG
      .fromTo(
        ring,
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: MOTION.support.drawDur, ease: MOTION.ease.inOut },
        '-=0.1',
      )
      .fromTo(
        tick,
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: MOTION.dur.fast, ease: MOTION.ease.out },
        '-=0.2',
      )
      .from(
        texts,
        {
          autoAlpha: 0,
          y: MOTION.dist.sm,
          stagger: MOTION.stagger.base,
          duration: MOTION.dur.fast,
          ease: MOTION.ease.out,
        },
        '-=0.2',
      );
  }, [sent]);

  // أنيميشن ظهور سطر الخطأ بقناع (overflow-hidden)
  useEffect(() => {
    if (!error || !errorMaskRef.current) return;
    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
    const errText = errorMaskRef.current.querySelector('[data-err-text]');

    if (!errText) return;

    if (isReduce) {
      gsap.set(errText, { yPercent: 0, opacity: 1 });
      return;
    }

    gsap.fromTo(
      errText,
      { yPercent: 100, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION.dur.fast,
        ease: MOTION.ease.out,
        overwrite: 'auto',
      },
    );
  }, [error]);

  const submit = (e) => {
    e.preventDefault();
    if (loading) return;

    const form = e.currentTarget;
    const d = new FormData(form);
    const emailVal = String(d.get('email') || '').trim();
    const msgVal = String(d.get('msg') || '').trim();

    // التحقق من البريد
    if (!/^\S+@\S+\.\S+$/.test(emailVal)) {
      setError('اكتب بريد إلكتروني صحيح');
      const emailFieldWrapper = form.querySelector('[data-field="email"]');
      shake(emailFieldWrapper);
      emailFieldWrapper?.querySelector('input')?.focus();
      return;
    }

    // التحقق من الرسالة
    if (msgVal.length < 10) {
      setError('الرسالة قصيرة، اشرح مشكلتك بتفصيل أكتر شوية');
      const msgFieldWrapper = form.querySelector('[data-field="msg"]');
      shake(msgFieldWrapper);
      msgFieldWrapper?.querySelector('textarea')?.focus();
      return;
    }

    setError('');
    setLoading(true);

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: String(d.get('name') || '').trim() || undefined, email: emailVal, msg: msgVal }),
    })
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (!r.ok || !j?.ok) throw new Error(j?.error || 'حصلت مشكلة، حاول تاني');
        setSent(true);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  const handleReset = () => {
    setSent(false);
    setError('');
    if (formRef.current) {
      formRef.current.style.display = 'block';
      gsap.set(formRef.current, { height: 'auto', opacity: 1 });
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* 2) نموذج التواصل التفاعلي */}
      <form
        ref={formRef}
        onSubmit={submit}
        noValidate
        className="card space-y-5 p-7"
        style={{ display: sent ? 'none' : 'block' }}
      >
        {/* حقل الاسم */}
        <label data-field="name" className="group relative block">
          <span className="mb-2 block text-[13px] font-medium text-muted transition-all duration-200 group-focus-within:-translate-y-1 group-focus-within:text-accent">
            الاسم
          </span>
          <div className="relative">
            <input
              name="name"
              className="field peer"
              placeholder="اسمك الكريم"
              autoComplete="name"
            />
            {/* الخط يترسم من البداية للنهاية عند التركيز */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-b-[10px]"
            >
              <div className="h-full w-full origin-right rtl:origin-right ltr:origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out peer-focus:scale-x-100" />
            </div>
          </div>
        </label>

        {/* حقل البريد الإلكتروني */}
        <label data-field="email" className="group relative block">
          <span className="mb-2 block text-[13px] font-medium text-muted transition-all duration-200 group-focus-within:-translate-y-1 group-focus-within:text-accent">
            البريد الإلكتروني
          </span>
          <div className="relative">
            <input
              name="email"
              type="email"
              dir="ltr"
              className="field peer text-start"
              placeholder="you@company.com"
              autoComplete="email"
              aria-invalid={!!error && error.includes('بريد')}
            />
            {/* الخط يترسم من البداية للنهاية عند التركيز */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-b-[10px]"
            >
              <div className="h-full w-full origin-right rtl:origin-right ltr:origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out peer-focus:scale-x-100" />
            </div>
          </div>
        </label>

        {/* حقل الرسالة */}
        <label data-field="msg" className="group relative block">
          <span className="mb-2 block text-[13px] font-medium text-muted transition-all duration-200 group-focus-within:-translate-y-1 group-focus-within:text-accent">
            رسالتك
          </span>
          <div className="relative">
            <textarea
              name="msg"
              rows={5}
              className="field peer resize-none"
              placeholder="إزاي نقدر نساعدك بالتفصيل؟"
              aria-invalid={!!error && error.includes('الرسالة')}
            />
            {/* الخط يترسم من البداية للنهاية عند التركيز */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-b-[10px]"
            >
              <div className="h-full w-full origin-right rtl:origin-right ltr:origin-left scale-x-0 bg-accent transition-transform duration-300 ease-out peer-focus:scale-x-100" />
            </div>
          </div>
        </label>

        {/* سطر الخطأ يظهر بقناع overflow-hidden مع دعم aria-live */}
        <div ref={errorMaskRef} className="overflow-hidden py-0.5" aria-live="polite">
          {error && (
            <p
              data-err-text
              role="alert"
              className="text-[13px] font-medium text-err"
            >
              {error}
            </p>
          )}
        </div>

        {/* زرار الإرسال */}
        <Magnetic className="w-full">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-75"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-accent border-t-transparent" />
                <span>جاري الإرسال...</span>
              </span>
            ) : (
              <span>إرسال الرسالة</span>
            )}
          </button>
        </Magnetic>
      </form>

      {/* 3) بطاقة الشكر بعد الإرسال الناجح مع رسم علامة الصح بـ DrawSVG */}
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="card flex flex-col items-center p-10 text-center outline-none"
        style={{ display: sent ? 'flex' : 'none' }}
      >
        <div
          data-disc
          className="relative grid h-24 w-24 place-items-center rounded-full"
          style={{ background: 'radial-gradient(circle, rgb(240 194 75 / .18), transparent 70%)' }}
        >
          <svg
            viewBox="0 0 100 100"
            className="h-20 w-20"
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

        <h3 data-fade className="mt-5 text-[22px] font-bold">
          وصلتنا رسالتك بنجاح
        </h3>
        <p data-fade className="mt-2 max-w-sm text-[15px] leading-7 text-muted">
          شكراً لتواصلك معنا. هيتم الرد على استفسارك ومتابعة طلبك خلال مواعيد العمل.
        </p>

        <button
          type="button"
          onClick={handleReset}
          className="btn btn-ghost mt-6 text-[13px]"
        >
          إرسال رسالة أخرى
        </button>
      </div>
    </div>
  );
}
