'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MOTION, MQ, inlineSign, fmt } from '@/lib/motion';
import { PLANS, EXTRA_DEVICE, CONTACT } from '@/lib/content';
import Icon from '@/components/ui/Icon';
import useMe from '@/components/auth/useMe';
import Magnetic from '@/components/motion/Magnetic';

gsap.registerPlugin(DrawSVGPlugin);

// الأسعار بالجنيه لكل جهاز كاشير. 3 دورات: شهري / سنوي / مدى الحياة.
const CYCLES = [
  { key: 'month', label: 'شهري', per: 'شهريًا', note: 'بتتحاسب كل شهر' },
  { key: 'year', label: 'سنوي', per: 'سنويًا', note: 'بتتحاسب مرة في السنة' },
  { key: 'life', label: 'مدى الحياة', per: 'مرة واحدة', note: 'دفعة واحدة، بدون تجديد' },
];

/**
 * مكون RollPrice: يبدل الرقم بحركة roll رأسية بقناع overflow-hidden
 * الرقم القديم يخرج لأعلى والجديد يدخل من تحت، مع دعم overwrite: 'auto'
 */
function RollPrice({ value, className = '' }) {
  const containerRef = useRef(null);
  const [currentVal, setCurrentVal] = useState(value);
  const [nextVal, setNextVal] = useState(null);
  const prevValRef = useRef(value);

  useEffect(() => {
    if (value === prevValRef.current) return;
    prevValRef.current = value;

    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
    if (isReduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- مزامنة مع تغيّر الـ prop بدون أنيميشن
      setCurrentVal(value);
      setNextVal(null);
      return;
    }

    setNextVal(value);
  }, [value]);

  useEffect(() => {
    if (nextVal === null || !containerRef.current) return;

    const el = containerRef.current;
    const oldEl = el.querySelector('[data-role="old"]');
    const newEl = el.querySelector('[data-role="new"]');

    if (!oldEl || !newEl) return;

    gsap.killTweensOf([oldEl, newEl]);
    gsap.set(newEl, { yPercent: 100, opacity: 0 });
    gsap.set(oldEl, { yPercent: 0, opacity: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(oldEl, { clearProps: 'transform,opacity' }); // نفس الـ span بيعرض الرقم الجديد: لازم نرجّعه ظاهر
        setCurrentVal(nextVal);
        setNextVal(null);
      },
    });

    tl.to(
      oldEl,
      {
        yPercent: -100,
        opacity: 0,
        duration: MOTION.pricing.rollDur,
        ease: MOTION.ease.out,
        overwrite: 'auto',
      },
      0,
    ).to(
      newEl,
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION.pricing.rollDur,
        ease: MOTION.ease.out,
        overwrite: 'auto',
      },
      0,
    );

    return () => {
      tl.kill();
    };
  }, [nextVal]);

  return (
    <span
      ref={containerRef}
      className={`relative inline-flex overflow-hidden align-baseline ${className}`}
      style={{ height: '1.15em' }}
      dir="ltr"
    >
      <span data-role="old" className="block select-none">
        {fmt(currentVal)}
      </span>
      {nextVal !== null && (
        <span data-role="new" className="absolute inset-0 block select-none">
          {fmt(nextVal)}
        </span>
      )}
    </span>
  );
}

export default function PricingTable({ plans = PLANS }) {
  const root = useRef(null);
  const groupRef = useRef(null);
  const pillRef = useRef(null);
  const btnRefs = useRef([]);
  const barsRef = useRef(null);
  const [idx, setIdx] = useState(1);
  const c = CYCLES[idx];
  const me = useMe();
  const [dl, setDl] = useState({ busy: false, msg: '' });
  const [plat, setPlat] = useState('Windows'); // لينكس (مش أندرويد) يحمّل نسخة Linux
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (/Linux/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent)) setPlat('Linux'); }, []);

  // مسجّل دخول: التنزيل يبدأ من نفس الصفحة (فحص توافر الملف ثم iframe مخفي، زي صفحة النجاح). التسجيل والحماية في /api/download.
  const startDownload = async () => {
    setDl({ busy: true, msg: '' });
    const url = `/api/download?platform=${plat}`;
    try {
      const j = await fetch(`${url}&check=1`).then((r) => r.json());
      if (!j.ok) return setDl({ busy: false, msg: j.error || 'التحميل مش متاح دلوقتي' });
      const a = document.createElement('a'); // رابط عادي بدل iframe: الـ CSP كانت هتمنع التحويل لرابط تخزين خارجي
      a.href = url;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setDl({ busy: false, msg: 'بدأ التنزيل، شوف مجلد التنزيلات.' });
    } catch {
      setDl({ busy: false, msg: 'مفيش اتصال بالسيرفر' });
    }
  };

  // الباقة الأساسية للمقارنة
  const targetPlan = plans[0] || PLANS[0];

  // الحسابات الديناميكية الدقيقة من بيانات PLANS
  const monthly1Yr = targetPlan.month * 12;
  const yearly1Yr = targetPlan.year;
  const lifetime = targetPlan.life;
  const yearlySavingAmount = monthly1Yr - yearly1Yr;
  const yearlySavingPercent = Math.round((yearlySavingAmount / monthly1Yr) * 100);

  // أقصى تكلفة كمعيار لمقياس الأعمدة
  const maxCost = Math.max(monthly1Yr, yearly1Yr, lifetime);
  const baseRatios = useMemo(
    () => [monthly1Yr / maxCost, yearly1Yr / maxCost, lifetime / maxCost],
    [monthly1Yr, yearly1Yr, lifetime, maxCost],
  );

  // تحريك مؤشر الدورة (Pill) المنزلق بـ GSAP (x و width)
  const updatePill = (targetIdx, immediate = false) => {
    const pill = pillRef.current;
    const btn = btnRefs.current[targetIdx];
    if (!pill || !btn) return;

    const targetX = btn.offsetLeft;
    const targetW = btn.offsetWidth;
    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;

    if (immediate || isReduce) {
      gsap.set(pill, { x: targetX, width: targetW, opacity: 1 });
    } else {
      gsap.to(pill, {
        x: targetX,
        width: targetW,
        opacity: 1,
        duration: MOTION.dur.ui,
        ease: MOTION.ease.out,
        overwrite: 'auto',
      });
    }
  };

  useEffect(() => {
    updatePill(idx, false);
  }, [idx]);

  useEffect(() => {
    const handleResize = () => updatePill(idx, true);
    window.addEventListener('resize', handleResize);
    // ضبط أولي فور تحميل الخطوط والـ DOM
    updatePill(idx, true);
    return () => window.removeEventListener('resize', handleResize);
  }, [idx]);

  useMotion(
    (m) => {
      const el = root.current;
      if (!el) return;
      ready(el);

      const cards = gsap.utils.toArray('[data-plan]', el);
      const glow = el.querySelector('[data-glow]');
      const featureItems = gsap.utils.toArray('[data-feature-item]', el);
      const checkPaths = gsap.utils.toArray('[data-check-icon] path', el);

      if (!m.full) {
        if (checkPaths.length) gsap.set(checkPaths, { drawSVG: '100%' });
        return;
      }

      // توهّج بيتحرك ببطء، ويقف لما الكارت يخرج من الشاشة (توفير للأداء)
      if (glow) {
        const drift = gsap.to(glow, { x: 36, y: 28, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        ScrollTrigger.create({ trigger: glow.parentElement, onToggle: (st) => drift.paused(!st.isActive) });
      }

      const tl = gsap.timeline({ delay: 0.2 });

      tl.from(cards, {
        autoAlpha: 0,
        y: MOTION.dist.md,
        scale: 0.97,
        duration: MOTION.dur.base,
        stagger: MOTION.stagger.loose,
        ease: MOTION.ease.out,
        clearProps: 'transform,opacity,visibility',
      });

      if (featureItems.length) {
        tl.from(
          featureItems,
          {
            autoAlpha: 0,
            x: inlineSign() * 12,
            duration: MOTION.dur.fast,
            stagger: MOTION.pricing.featuresStagger,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.4',
        );
      }

      if (checkPaths.length) {
        tl.from(
          checkPaths,
          {
            drawSVG: '0%',
            duration: MOTION.pricing.drawDur,
            stagger: MOTION.pricing.featuresStagger,
            ease: MOTION.ease.out,
            clearProps: 'strokeDashoffset,strokeDasharray',
          },
          '<',
        );
      }
    },
    root,
    [],
  );

  // تحريك شارة التوفير pop عند الانتقال للسنوي أو مدى الحياة
  useEffect(() => {
    if (idx === 0) return; // الشهري ليس به شارة توفير خاصة
    const badges = gsap.utils.toArray('[data-saving-badge]', root.current);
    if (!badges.length) return;

    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
    if (isReduce) {
      gsap.set(badges, { scale: 1, opacity: 1 });
    } else {
      gsap.fromTo(
        badges,
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: MOTION.pricing.popDur,
          ease: MOTION.ease.pop,
          overwrite: 'auto',
        },
      );
    }
  }, [idx]);

  // تحريك الأعمدة عند تغيّر دورة الدفع بـ gsap.to مع overwrite: 'auto'
  useEffect(() => {
    const el = barsRef.current;
    if (!el) return;

    const barFills = gsap.utils.toArray('[data-bar-fill]', el);
    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;

    barFills.forEach((bar, i) => {
      const targetScale = Math.min(1, baseRatios[i] * (i === idx ? 1.04 : 1));
      if (isReduce) {
        gsap.set(bar, { scaleX: targetScale });
      } else {
        gsap.to(bar, {
          scaleX: targetScale,
          duration: MOTION.dur.fast,
          ease: MOTION.ease.out,
          overwrite: 'auto',
        });
      }
    });
  }, [idx, baseRatios]);

  const handleCycleChange = (newIdx) => {
    if (newIdx === idx) return;
    setIdx(newIdx);

    if (typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches) return;

    // نبضة خفيفة للكروت عند تغيير دورة الفوترة مع منع تداخل الضغطات السريعة
    const cards = gsap.utils.toArray('[data-plan]', root.current);
    gsap.fromTo(
      cards,
      { scale: 0.985 },
      {
        scale: 1,
        duration: MOTION.dur.ui,
        ease: MOTION.ease.pop,
        stagger: MOTION.stagger.tight,
        overwrite: 'auto',
      },
    );
  };

  const saving = (p) => Math.round((1 - p.year / (p.month * 12)) * 100);

  return (
    <div ref={root} data-m="" className="mt-10">
      {/* 1) مفتاح الدورة: مؤشر منزلق (pill) ورا الخيار النشط بـ GSAP */}
      <div
        ref={groupRef}
        className="relative inline-flex rounded-full border border-line-2 bg-fg/5 p-1"
        role="group"
        aria-label="دورة الفوترة"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-accent opacity-0"
          style={{ left: 0 }}
        />
        {CYCLES.map((x, i) => (
          <button
            key={x.key}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            aria-pressed={idx === i}
            onClick={() => handleCycleChange(i)}
            className={`relative z-10 w-32 rounded-full py-2.5 text-[14px] font-semibold transition-colors duration-200 sm:w-36 ${
              idx === i ? 'text-on-accent' : 'text-muted hover:text-fg'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[14px] text-muted">الأسعار بالجنيه، لكل جهاز كاشير.</p>

      {/* 2 و 3 و 4) كروت الباقات والحد الدوار وشارات التوفير والمميزات مع علامة الصح */}
      <div className="mx-auto mt-10 max-w-4xl text-start">
        {plans.map((p) => (
          <div
            key={p.id}
            data-plan
            className="relative overflow-hidden rounded-[calc(var(--radius)+6px)] border border-line-2 bg-surface shadow-[0_40px_90px_-50px_var(--accent)] md:grid md:grid-cols-[1.05fr_1fr]"
          >
            {/* توهّج برتقالي هادي خلف السعر */}
            <div
              aria-hidden="true"
              data-glow
              className="pointer-events-none absolute -start-20 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
            />

            {/* لوحة السعر */}
            <div className="relative flex flex-col p-8 sm:p-10">
              <span className="chip self-start !border-accent/40 !text-accent">30 يوم تجربة مجانية · بدون بطاقة</span>
              <h3 className="mt-5 text-[28px] font-bold">{p.name}</h3>
              <p className="mt-1 text-[14px] text-muted">{p.desc}</p>

              {/* السعر: تبديل roll رأسي سلس بدون قفزة أو layout shift */}
              <div className="mt-7 flex items-end gap-2">
                <RollPrice value={p[c.key]} className="text-[64px] font-bold leading-none tracking-tight text-accent" />
                <span className="pb-2 text-[14px] text-muted">جنيه / {c.per}</span>
              </div>

              {/* شارة التوفير: تعمل pop عند الانتقال للسنوي أو مدى الحياة */}
              <div className="mt-3 flex h-7 items-center">
                {c.key === 'year' && (
                  <span data-saving-badge className="inline-flex items-center gap-1.5 rounded-full border border-ok/30 bg-ok/15 px-2.5 py-0.5 text-[12px] font-bold text-ok">
                    <Icon name="trend" size={13} />
                    وفّر {saving(p)}% عن الشهري
                  </span>
                )}
                {c.key === 'life' && (
                  <span data-saving-badge className="inline-flex items-center gap-1.5 rounded-full border border-accent-2/30 bg-accent-2/15 px-2.5 py-0.5 text-[12px] font-bold text-accent-2">
                    <Icon name="sparkles" size={13} />
                    ادفع مرة واحدة · بدون تجديد
                  </span>
                )}
                {c.key === 'month' && <span className="text-[13px] text-faint">{c.note}</span>}
              </div>

              <div className="mt-auto pt-9">
                <Magnetic className="w-full">
                  {me ? (
                    <button type="button" onClick={startDownload} disabled={dl.busy} className="btn btn-primary w-full">
                      {dl.busy ? 'جاري التحضير...' : 'ابدأ تجربتك المجانية'}
                    </button>
                  ) : (
                    // غير مسجّل: بيتحوّل للدخول وبيرجع للتنزيل بعدها (الحماية في proxy و requireUser)
                    <Link href={`/download/success?platform=${plat}`} className="btn btn-primary w-full">
                      ابدأ تجربتك المجانية
                    </Link>
                  )}
                </Magnetic>
                {dl.msg && <p role="status" className="mt-3 text-center text-[13px] text-muted">{dl.msg}</p>}
              </div>
            </div>

            {/* لوحة "اللي في اشتراكك": على شكل إيصال بخط متقطّع */}
            <div className="relative border-t border-dashed border-line-2 bg-surface-2/50 p-8 sm:p-10 md:border-s md:border-t-0">
              <span className="eyebrow">اللي في اشتراكك</span>
              <ul className="mt-5">
                {p.features.map((f) => (
                  <li
                    key={f}
                    data-feature-item
                    className="flex items-center gap-3 border-b border-dashed border-line py-3.5 text-[15px] last:border-b-0"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                      <Icon name="check" size={14} strokeWidth={2.6} data-check-icon />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* جهاز إضافي: أيضاً مع حركة RollPrice */}
      <div
        data-plan
        className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-6 text-start"
      >
        <div>
          <h3 className="text-[18px] font-semibold">{EXTRA_DEVICE.name}</h3>
          <p className="mt-1 text-[13px] text-muted">زوّد أجهزة على اشتراكك بنفس دورة الفوترة.</p>
        </div>
        <div className="flex items-end gap-2">
          <RollPrice
            value={EXTRA_DEVICE[c.key]}
            className="text-[36px] font-bold leading-none"
          />
          <span className="pb-1 text-[13px] text-muted">جنيه / {c.per}</span>
        </div>
      </div>

      {/* الاشتراك بعد التجربة: فودافون كاش + تأكيد على واتساب، والمفتاح بيوصل على الحساب من الأدمن */}
      <div data-plan className="card mt-6 p-6 text-start sm:p-8">
        <h3 className="text-[20px] font-bold">جرّب الأول، وادفع لما تقتنع</h3>
        <p className="mt-1 text-[14px] leading-7 text-muted">مفيش دفع قبل ما تشوف التطبيق شغّال في محلك. بعد التجربة الاشتراك بيخلص في 3 خطوات:</p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: 'download', t: 'حمّل وجرّب', d: 'نزّل التطبيق وابدأ تجربتك المجانية من جواه، من غير بطاقة.' },
            { icon: 'card', t: 'حوّل بفودافون كاش', d: CONTACT.vodafone ? 'حوّل قيمة الاشتراك على الرقم ده، وابعتلنا صورة التحويل على واتساب.' : 'كلّمنا على واتساب وهنبعتلك رقم التحويل وقيمة الاشتراك.', num: CONTACT.vodafone.replace(/^20/, '0') },
            { icon: 'key', t: 'المفتاح على حسابك', d: 'بعد التأكد من التحويل بنفعّل ترخيصك، ومفتاح التفعيل بيظهر في صفحة حسابك.' },
          ].map((st, i) => (
            <li key={st.t} className="rounded-2xl border border-line bg-surface-2/40 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent-2"><Icon name={st.icon} size={20} /></span>
                <span className="font-mono text-[12px] text-faint" dir="ltr">0{i + 1}</span>
              </div>
              <h4 className="mt-4 text-[16px] font-semibold">{st.t}</h4>
              <p className="mt-1 text-[13px] leading-6 text-muted">{st.d}</p>
              {st.num && <p className="mt-3 select-all font-mono text-[16px] font-semibold tracking-wider" dir="ltr">{st.num}</p>}
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/download" className="btn btn-primary">ابدأ التجربة</Link>
          {CONTACT.whatsapp && (
            <Link href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('جرّبت Fox وعايز أشترك')}`} className="btn btn-ghost">أكّد اشتراكك على واتساب</Link>
          )}
        </div>
      </div>

      {/* ═══ مشهد توفير مقارن تحت الكروت ═══ */}
      <div
        ref={barsRef}
        data-plan
        className="card border-line-2 mt-10 bg-surface-2/40 p-6 text-start sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="chip border-accent/40 text-accent font-semibold !py-0.5 !text-[12px]">
                مقارنة ذكية للتوفير
              </span>
              <span className="font-mono text-[13px] text-muted">({targetPlan.name})</span>
            </div>
            <h4 className="mt-2 text-[20px] font-bold leading-tight">كم تدفع على مدار عام كامل؟</h4>
          </div>
          <div className="text-start sm:text-end">
            <span className="block text-[12px] text-muted">التوفير السنوي المباشر</span>
            <span className="text-[22px] font-bold text-ok" dir="ltr">
              +{yearlySavingAmount.toLocaleString('en-US')} ج.م
            </span>
          </div>
        </div>

        {/* أشرطة المقارنة الأفقية الثلاثة */}
        <div className="mt-6 space-y-6">
          {/* 1. شهري لمدة سنة */}
          <div
            data-bar-row
            data-active={idx === 0 ? '' : undefined}
            className="rounded-xl p-3.5 transition-colors data-[active]:bg-fg/5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="flex items-center gap-2 font-medium">
                <span className="h-2 w-2 rounded-full bg-faint" />
                الدفع الشهري (تراكمي 12 شهر)
              </span>
              <div className="flex items-baseline gap-2 font-mono">
                <span className="text-[12px] text-faint">({targetPlan.month} × 12) =</span>
                <span className="text-[18px] font-bold text-fg" dir="ltr">
                  {monthly1Yr.toLocaleString('en-US')} جنيه
                </span>
              </div>
            </div>
            <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-line-2">
              <div
                data-bar-fill
                className={`h-full origin-right rounded-full transition-colors ${
                  idx === 0 ? 'bg-accent shadow-[0_0_10px_var(--accent)]' : 'bg-faint/60'
                }`}
                style={{ transform: `scaleX(${baseRatios[0]})` }}
              />
            </div>
            <span className="mt-1.5 block text-[12px] text-faint">
              أعلى تكلفة سنوية — ملائم فقط للتجربة قصيرة المدى.
            </span>
          </div>

          {/* 2. سنوي لسنة كاملة */}
          <div
            data-bar-row
            data-active={idx === 1 ? '' : undefined}
            className="rounded-xl p-3.5 transition-colors data-[active]:bg-fg/5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="flex items-center gap-2 font-medium">
                <span className="h-2 w-2 rounded-full bg-accent" />
                الاشتراك السنوي (دفعة سنوية واحدة)
              </span>
              <div className="flex items-baseline gap-2 font-mono">
                <span className="chip border-ok/30 bg-ok/15 text-ok !py-0.5 !text-[11px]">
                  وفّر {yearlySavingPercent}%
                </span>
                <span className="text-[18px] font-bold text-accent" dir="ltr">
                  {yearly1Yr.toLocaleString('en-US')} جنيه
                </span>
              </div>
            </div>
            <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-line-2">
              <div
                data-bar-fill
                className={`h-full origin-right rounded-full transition-colors ${
                  idx === 1 ? 'bg-accent shadow-[0_0_10px_var(--accent)]' : 'bg-accent/60'
                }`}
                style={{ transform: `scaleX(${baseRatios[1]})` }}
              />
            </div>
            <span className="mt-1.5 block text-[12px] text-accent-2">
              الخيار الأفضل للأنشطة المستقرة — توفير {yearlySavingAmount.toLocaleString('en-US')}{' '}
              جنيه فورًا مع دعم وتحديثات كاملة.
            </span>
          </div>

          {/* 3. مدى الحياة */}
          <div
            data-bar-row
            data-active={idx === 2 ? '' : undefined}
            className="rounded-xl p-3.5 transition-colors data-[active]:bg-fg/5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
              <span className="flex items-center gap-2 font-medium">
                <span className="h-2 w-2 rounded-full bg-accent-2" />
                ترخيص مدى الحياة (شراء لمرة واحدة فقط)
              </span>
              <div className="flex items-baseline gap-2 font-mono">
                <span className="chip border-accent-2/30 bg-accent-2/15 text-accent-2 !py-0.5 !text-[11px]">
                  استثمار دائم
                </span>
                <span className="text-[18px] font-bold text-accent-2" dir="ltr">
                  {lifetime.toLocaleString('en-US')} جنيه
                </span>
              </div>
            </div>
            <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-line-2">
              <div
                data-bar-fill
                className={`h-full origin-right rounded-full transition-colors ${
                  idx === 2 ? 'bg-accent shadow-[0_0_10px_var(--accent)]' : 'bg-accent-2/60'
                }`}
                style={{ transform: `scaleX(${baseRatios[2]})` }}
              />
            </div>
            <span className="mt-1.5 block text-[12px] text-faint">
              يدفع ثمنه بالكامل بعد أقل من 20 شهر مقارنة بالشهري — ويبقى ملكك للأبد بدون أي تجديد.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
