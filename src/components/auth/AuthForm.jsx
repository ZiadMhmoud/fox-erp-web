'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap } from '@/lib/gsap';
import { shake } from '@/lib/fx';
import { MOTION, MQ } from '@/lib/motion';
import Icon from '@/components/ui/Icon';
import Magnetic from '@/components/motion/Magnetic';
import { useAuthEnter } from '@/components/auth/AuthCard';

gsap.registerPlugin(DrawSVGPlugin);

// القواعد بالاسم (الدوال مينفعش تتبعت من Server Component لـ Client Component)
const RULES = {
  email: [(v) => /^\S+@\S+\.\S+$/.test(v), 'اكتب بريد إلكتروني صحيح'],
  name: [(v) => v.trim().length >= 2, 'اكتب اسمك'],
  min6: [(v) => v.length >= 6, 'كلمة المرور 6 حروف على الأقل'],
  min8: [(v) => v.length >= 8, 'كلمة المرور 8 حروف على الأقل'],
  ref: [(v) => v.length > 0, 'اختار من أين عرفت Fox'],
};

// الحقول المشتركة بين sign-in و sign-up: AuthCard ما بيعيدش دخولها عند الانتقال بينهم
const KEEP = new Set(['email', 'password']);
const reduced = () => window.matchMedia(MQ.reduce).matches;

// حقل بلابل عايم + خط بيترسم تحت الحقل عند focus (CSS transform فقط) + إظهار/إخفاء كلمة المرور.
function Field({ f, invalid, onChange }) {
  const [show, setShow] = useState(false);
  const isPw = f.type === 'password';
  const id = `f-${f.name}`;
  if (f.type === 'choice') {
    // مجموعة أزرار radio (إجباري): بالكيبورد بالأسهم، والاختيار بيتبعت مع الفورم باسم الحقل
    return (
      <fieldset data-fin data-field className="min-w-0">
        <legend className="mb-2 text-[13px] font-medium text-muted">{f.label} <span aria-hidden="true" className="text-accent">*</span></legend>
        <div role="radiogroup" aria-required="true" aria-invalid={invalid} aria-describedby={invalid ? 'form-error' : undefined} className="flex flex-wrap gap-2">
          {f.options.map((o) => (
            <label key={o} className="relative">
              <input type="radio" name={f.name} value={o} onChange={onChange} className="peer sr-only" />
              <span className={`chip cursor-pointer select-none transition-colors hover:border-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent ${invalid ? '!border-err' : ''}`}>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <div data-fin data-field {...(KEEP.has(f.name) ? { 'data-keep': '' } : {})} className="relative">
      <input
        id={id}
        name={f.name}
        type={isPw && show ? 'text' : f.type}
        dir={f.type === 'text' ? undefined : 'ltr'}
        placeholder={f.placeholder}
        autoComplete={f.autoComplete}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'form-error' : undefined}
        onChange={onChange}
        className={`peer field !pb-2 !pt-6 placeholder:!text-transparent focus:placeholder:!text-faint ${f.type === 'text' ? '' : 'text-start'} ${isPw ? '!ps-12' : ''}`}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute start-4 top-4 text-[15px] text-muted transition-[translate,scale,color] duration-200 motion-reduce:transition-none rtl:origin-right ltr:origin-left peer-focus:-translate-y-[11px] peer-focus:scale-[.8] peer-focus:text-accent peer-[:not(:placeholder-shown)]:-translate-y-[11px] peer-[:not(:placeholder-shown)]:scale-[.8]"
      >
        {f.label}
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 scale-x-0 rounded-full bg-accent transition-[scale] duration-300 motion-reduce:transition-none rtl:origin-right ltr:origin-left peer-focus:scale-x-100" />
      {isPw && (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={show}
          className="absolute end-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:text-fg"
        >
          <Icon name="eye" size={20} className={`col-start-1 row-start-1 transition-[opacity,scale,rotate] duration-300 motion-reduce:transition-none ${show ? 'scale-50 -rotate-45 opacity-0' : ''}`} />
          <Icon name="eyeOff" size={20} className={`col-start-1 row-start-1 transition-[opacity,scale,rotate] duration-300 motion-reduce:transition-none ${show ? '' : 'scale-50 rotate-45 opacity-0'}`} />
        </button>
      )}
    </div>
  );
}

// فورم دخول/تسجيل متوصّل بالـ API (/api/auth/<action>): التحقق الفعلي على السيرفر، والفورم هنا للتجربة السريعة.
// الخطأ: shake للحقل + سطر بيظهر بقناع. الإرسال: دوّار لحد ما السيرفر يرد، ثم علامة صح ثم الانتقال لـ redirect اللي السيرفر حدده.
export default function AuthForm({ fields, submit, next, action }) {
  const router = useRouter();
  const form = useRef(null);
  const errBox = useRef(null);
  const btn = useRef(null);
  const tl = useRef(null);
  const [error, setError] = useState({ field: '', msg: '' });
  const [busy, setBusy] = useState(false);

  useAuthEnter(form, '[data-fin]', 0.35);

  // سطر الخطأ: يظهر بقناع. مع reduce بيظهر فورًا بدون حركة (والخطأ يفضل ظاهر).
  useEffect(() => {
    const el = errBox.current;
    if (!error.msg) {
      gsap.set(el, { height: 0, opacity: 0 });
      return;
    }
    if (reduced()) gsap.set(el, { height: 'auto', opacity: 1 });
    else gsap.fromTo(el, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: MOTION.dur.fast, ease: MOTION.ease.out });
    return () => gsap.killTweensOf(el);
  }, [error.msg]);

  useEffect(() => () => tl.current?.kill(), []);

  // تنقّل كامل (مش router.push): الكوكي اتغيّر، ولازم الـ Router Cache يتمسح عشان الصفحات المحمية ما تتعرضش من نسخة قديمة اتعملها prefetch وانت مسجّل خروج
  const go = (url) => window.location.assign(url);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const d = Object.fromEntries(new FormData(e.currentTarget));
    for (const f of fields) {
      const [ok, msg] = RULES[f.rule] ?? [() => true, ''];
      if (!ok(String(d[f.name] ?? ''))) {
        setError({ field: f.name, msg });
        const el = form.current.elements[f.name];
        const first = el?.[0] ?? el; // radio group بيرجّع RadioNodeList
        shake(first.closest('[data-field]'));
        first.focus();
        return;
      }
    }
    setBusy(true);
    const full = !reduced();
    const k = MOTION.authForm;
    const q = (s) => btn.current.querySelector(s);
    let spin;
    if (full) {
      gsap.set(q('[data-arc]'), { drawSVG: k.arc });
      gsap.to(q('[data-label]'), { autoAlpha: 0, duration: MOTION.dur.ui });
      gsap.to(q('[data-spin]'), { autoAlpha: 1, duration: MOTION.dur.ui });
      spin = gsap.to(q('[data-spin]'), { rotation: '+=360', duration: k.spinDur, ease: 'none', repeat: -1 });
    }

    // الرد الفعلي من السيرفر (JWT في كوكي httpOnly، ومفيش حاجة حساسة بترجع للمتصفح)
    let res = { ok: false, error: 'مفيش اتصال بالسيرفر، حاول تاني' };
    try {
      const r = await fetch(`/api/auth/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, next }) });
      res = await r.json().catch(() => ({ ok: false, error: 'حصل خطأ غير متوقع' }));
    } catch {}

    if (!res.ok) {
      spin?.kill();
      if (full) {
        gsap.to(q('[data-spin]'), { autoAlpha: 0, duration: MOTION.dur.ui });
        gsap.to(q('[data-label]'), { autoAlpha: 1, duration: MOTION.dur.ui });
      }
      setBusy(false);
      setError({ field: '', msg: res.error || 'حصل خطأ، حاول تاني' });
      shake(btn.current.closest('[data-fin]'));
      return;
    }
    if (!full) {
      go(res.redirect);
      return;
    }
    spin.kill();
    tl.current = gsap
      .timeline({ onComplete: () => go(res.redirect) })
      .to(q('[data-spin]'), { autoAlpha: 0, duration: MOTION.dur.ui })
      .to(q('[data-done]'), { autoAlpha: 1, duration: MOTION.dur.ui }, '<')
      .fromTo(q('[data-tick]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: k.checkDur }, '<')
      .to({}, { duration: k.goDelay });
  };

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-4">
      {fields.map((f) => (
        <Field key={f.name} f={f} invalid={error.field === f.name} onChange={() => error.msg && setError({ field: '', msg: '' })} />
      ))}
      <div ref={errBox} className="overflow-hidden" style={{ height: 0, opacity: 0 }}>
        <p id="form-error" aria-live="polite" className="text-[13px] font-medium text-err">{error.msg}</p>
      </div>
      <div data-fin data-keep>
        <Magnetic className="w-full">
          <button ref={btn} type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary w-full disabled:cursor-wait">
            <span className="grid place-items-center">
              <span data-label className="col-start-1 row-start-1">{submit}</span>
              <span data-spin aria-hidden="true" className="invisible col-start-1 row-start-1 grid">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="!transform-none">
                  <circle cx="12" cy="12" r="9" className="opacity-25" />
                  <circle data-arc cx="12" cy="12" r="9" />
                </svg>
              </span>
              <span data-done aria-hidden="true" className="invisible col-start-1 row-start-1 grid">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="!transform-none">
                  <path data-tick d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            </span>
          </button>
        </Magnetic>
      </div>
    </form>
  );
}
