'use client';

import { useRef, useState, useEffect } from 'react';
import { gsap, ready, useMotion } from '@/lib/gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MOTION, MQ } from '@/lib/motion';
import Icon from '@/components/ui/Icon';

gsap.registerPlugin(DrawSVGPlugin);

/**
 * مكون زر النسخ التفاعلي لمفتاح الترخيص
 * 2) يتحول لعلامة صح مرسومة بـ DrawSVG لمدة قصيرة مع try/catch
 */
function CopyKeyButton({ licenseKey }) {
  const [copied, setCopied] = useState(false);
  const checkRef = useRef(null);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(licenseKey);
        setCopied(true);
      }
    } catch {
      // احتياطي في حال رفض الصلاحية
      setCopied(false);
    }
  };

  useEffect(() => {
    if (!copied) return;

    const isReduce = typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
    const path = checkRef.current?.querySelector('path');

    if (path) {
      if (isReduce) {
        gsap.set(path, { drawSVG: '100%' });
      } else {
        gsap.fromTo(
          path,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: MOTION.dur.ui * 0.8, ease: MOTION.ease.out },
        );
      }
    }

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'تم نسخ المفتاح' : 'نسخ مفتاح الترخيص'}
      className="inline-flex items-center justify-center rounded-lg border border-line-2 bg-surface-2 p-1.5 text-muted transition-colors hover:border-accent/40 hover:text-fg focus-visible:outline-accent"
    >
      {copied ? (
        <span ref={checkRef} className="text-ok">
          <Icon name="check" size={14} strokeWidth={2.5} />
        </span>
      ) : (
        <Icon name="file" size={14} />
      )}
    </button>
  );
}

/**
 * عرض تاريخ الانتهاء مع حساب الأيام المتبقية
 * 3) لو باقي أقل من 30 يوم يظهر "ينتهي قريبًا" بنقطة بتنبض مرة أو اتنين فقط
 */
function ExpirationBadge({ expStr }) {
  const dotRef = useRef(null);
  const expDate = new Date(expStr);
  const now = new Date();
  const diffTime = expDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isExpired = diffDays < 0;
  const isNear = diffDays >= 0 && diffDays <= 30;

  useMotion(
    (c) => {
      const dot = dotRef.current;
      if (!dot || !isNear) return;

      if (!c.full) {
        gsap.set(dot, { scale: 1, opacity: 1 });
        return;
      }

      // نبض مرة أو مرتين فقط (repeat: 1)
      gsap.fromTo(
        dot,
        { scale: 1, opacity: 1 },
        {
          scale: 1.6,
          opacity: 0.2,
          duration: 0.45,
          repeat: 1,
          yoyo: true,
          ease: 'power1.inOut',
        },
      );
    },
    dotRef,
    [isNear],
  );

  return (
    <div>
      <span className="block text-[12px] text-faint">ينتهي في</span>
      <div className="mt-0.5 flex items-center gap-1.5">
        {isExpired ? (
          <span className="text-[13px] font-semibold text-err">منتهي ({expStr})</span>
        ) : isNear ? (
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-err">
            <span
              ref={dotRef}
              className="inline-block h-2 w-2 rounded-full bg-err shadow-[0_0_6px_var(--err)]"
            />
            ينتهي قريبًا (خلال {diffDays} يوم)
          </span>
        ) : (
          <span className="font-mono text-[13px] font-semibold" dir="ltr">
            {expStr}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * ProfileClientView:
 * 4) الأفاتار والاسم: دخول هادي (scale 0.9 لـ 1 + opacity) مرة واحدة
 * 5) قائمة التحميلات: stagger خفيف، وأيقونة التحميل بتتحرك على hover
 * 6) أبعاد مطابقة تماماً لـ ProfileSkeleton (h-32 للكارت الأول، h-44 للكروت، h-56 للتحميلات)
 */
export default function ProfileClientView({ user, licenses = [], recentReleases = [] }) {
  const root = useRef(null);
  const heroRef = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);

      const hero = heroRef.current;
      const downloads = gsap.utils.toArray('[data-download-item]', el);

      if (!c.full) {
        if (hero) gsap.set(hero, { scale: 1, opacity: 1 });
        downloads.forEach((d) => gsap.set(d, { opacity: 1, y: 0 }));
        return;
      }

      // 4) دخول هادي للأفاتار والاسم (scale 0.9 لـ 1 + opacity)
      if (hero) {
        gsap.fromTo(
          hero,
          { scale: 0.92, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: MOTION.dur.ui,
            ease: MOTION.ease.out,
          },
        );
      }

      // 5) قائمة آخر التحميلات تدخل بـ stagger خفيف
      if (downloads.length) {
        gsap.fromTo(
          downloads,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION.dur.ui * 0.8,
            stagger: MOTION.stagger.tight,
            ease: MOTION.ease.out,
            delay: 0.1,
          },
        );
      }
    },
    root,
    [],
  );

  return (
    <div ref={root} data-m="" className="space-y-6">
      {/* 4 و 6) كارت المستخدم: يطابق h-32 في السكيلتون (128px) مع دخول هادئ */}
      <section
        ref={heroRef}
        className="card flex min-h-[128px] flex-wrap items-center gap-5 p-6"
      >
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent text-[24px] font-bold text-on-accent shadow-sm">
          {user.name.slice(0, 1)}
        </span>
        <div className="flex-1">
          <h1 className="text-[24px] font-bold">{user.name}</h1>
          <p className="text-[14px] text-muted" dir="ltr">
            {user.email}
          </p>
        </div>
        <span className="chip !text-ok border-ok/30 bg-ok/10">{user.status}</span>
      </section>

      {/* 1 و 2 و 3 و 6) كروت التراخيص: تطابق h-44 في السكيلتون (176px) */}
      <section>
        <h2 className="mb-4 text-[18px] font-semibold">تراخيصي</h2>
        {!licenses.length && (
          <p className="card p-6 text-[14px] leading-7 text-muted">مفيش مفتاح تفعيل لسه. بعد ما تجرّب التطبيق وتشترك (فودافون كاش)، بنفعّل ترخيصك ومفتاحه بيظهر هنا.</p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {licenses.map((l) => (
            <div
              key={l.key}
              className="card flex min-h-[176px] flex-col justify-between p-6 transition-colors hover:border-line-2"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent-2">
                    <Icon name="key" size={20} />
                  </span>
                  <span className="chip">{l.plan}</span>
                </div>

                {/* مفتاح الترخيص مع زر النسخ التفاعلي */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="font-mono text-[14px] tracking-wider text-fg select-all" dir="ltr">
                    {l.key}
                  </p>
                  <CopyKeyButton licenseKey={l.key} />
                </div>
              </div>

              {/* شريط تقدم الأجهزة وتاريخ الانتهاء */}
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-3">
                <div>
                  <span className="block text-[12px] text-faint">الأجهزة المسموحة</span>
                  <span className="mt-0.5 block font-mono text-[13px] font-semibold" dir="ltr">{l.maxDevices}</span>
                </div>
                <ExpirationBadge expStr={l.exp} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5 و 6) كارت آخر التحميلات: يطابق h-56 في السكيلتون (224px) مع hover على الأيقونة */}
      <section className="card min-h-[224px] p-6">
        <h2 className="mb-4 text-[18px] font-semibold">آخر التحميلات</h2>
        <ul className="divide-y divide-line">
          {recentReleases.map((r) => (
            <li
              key={r.v}
              data-download-item
              className="group flex items-center justify-between py-3 text-[14px] transition-colors"
            >
              <span className="flex items-center gap-3">
                <span className="transition-transform duration-200 group-hover:translate-y-0.5 text-muted group-hover:text-accent">
                  <Icon name="download" size={18} />
                </span>
                <span className="font-medium">Fox v{r.v}</span>
              </span>
              <span className="text-[13px] text-faint">{r.date}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
