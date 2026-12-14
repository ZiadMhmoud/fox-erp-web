'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap } from '@/lib/gsap';
import { shake } from '@/lib/fx';
import { MOTION, MQ } from '@/lib/motion';

gsap.registerPlugin(DrawSVGPlugin);

const LEN = 6;
const reduced = () => window.matchMedia(MQ.reduce).matches;

// خانات OTP متوصّلة بالسيرفر: التحقق والإرسال والعدّاد كلهم من /api/auth/*. الإيميل مش بيتبعت من المتصفح أبدًا (بييجي من كوكي موقّع).
// الحركة: pop عند الملء، تركيز تلقائي، لصق بـ stagger، نجاح بالـ accent وعلامة بتترسم، وعدّاد إعادة الإرسال بحلقة.
export default function OtpForm({ maskedEmail = '', initialWait = 0, devHint = false }) {
  const router = useRouter();
  const box = useRef(null);
  const inputs = useRef([]);
  const tick = useRef(null);
  const ring = useRef(null);
  const secs = useRef(null);
  const resendTween = useRef(null);
  const busy = useRef(false);
  const [vals, setVals] = useState(Array(LEN).fill(''));
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [done, setDone] = useState(false);
  const [counting, setCounting] = useState(initialWait > 0);

  // عدّاد إعادة الإرسال: الحلقة (DrawSVG) بتفضى، والثواني من الساعة الحقيقية (مش من الـ ticker) عشان التاب المخفي ما يبوّظهاش
  const startCount = (total) => {
    resendTween.current?.kill();
    if (!(total > 0)) {
      setCounting(false);
      return;
    }
    setCounting(true);
    const t0 = Date.now();
    const full = !reduced();
    const arc = full ? gsap.fromTo(ring.current, { drawSVG: '100%' }, { drawSVG: '0%', duration: total, ease: 'none', paused: true }) : null;
    if (!full) gsap.set(ring.current, { drawSVG: '100%' });
    const timer = gsap.to({}, {
      duration: total,
      onUpdate() {
        const left = Math.max(0, total - (Date.now() - t0) / 1000);
        if (secs.current) secs.current.textContent = String(Math.ceil(left));
        arc?.progress(1 - left / total);
        if (left <= 0) {
          this.kill();
          if (!arc) gsap.set(ring.current, { drawSVG: '0%' });
          setCounting(false);
        }
      },
    });
    resendTween.current = { kill: () => { timer.kill(); arc?.kill(); } };
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    startCount(initialWait);
    return () => resendTween.current?.kill();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pop = (idx) => {
    if (reduced()) return;
    gsap.fromTo(
      idx.map((i) => inputs.current[i]),
      { scale: 1.15 },
      { scale: 1, duration: MOTION.dur.ui, ease: MOTION.ease.pop, stagger: MOTION.authForm.otpPopStagger },
    );
  };

  const fail = (msg) => {
    setError(msg);
    shake(box.current);
    if (!reduced()) gsap.to(inputs.current, { borderColor: 'var(--err)', duration: 0.15, yoyo: true, repeat: 1 });
    setTimeout(() => {
      setVals(Array(LEN).fill(''));
      inputs.current[0]?.focus();
    }, 400);
  };

  const verify = async (arr) => {
    const code = arr.join('');
    if (code.length < LEN || busy.current) return;
    busy.current = true;
    setError('');
    let r = { ok: false, error: 'مفيش اتصال بالسيرفر، حاول تاني' };
    try {
      const res = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      r = await res.json().catch(() => ({ ok: false, error: 'حصل خطأ غير متوقع' }));
    } catch {}
    busy.current = false;

    if (r.ok) {
      setDone(true);
      const full = !reduced();
      if (full) pop([0, 1, 2, 3, 4, 5]);
      setTimeout(() => window.location.assign(r.redirect), full ? MOTION.authForm.otpGo * 1000 : 450);
    } else if (r.restart) {
      router.push('/sign-up');
    } else {
      fail(r.error || 'الكود غير صحيح');
    }
  };

  // علامة النجاح بتترسم لما تظهر
  useEffect(() => {
    if (done && tick.current && !reduced()) gsap.fromTo(tick.current, { drawSVG: '0%' }, { drawSVG: '100%', duration: MOTION.authForm.checkDur, delay: 0.2 });
  }, [done]);

  const setAt = (i, ch) => {
    const next = inputs.current.map((el, k) => (k === i ? ch : el?.value ?? ''));
    setVals(next);
    if (ch) {
      pop([i]);
      inputs.current[i + 1]?.focus();
      verify(next);
    }
  };

  const onPaste = (e) => {
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LEN);
    if (!digits) return;
    e.preventDefault();
    const next = Array.from({ length: LEN }, (_, i) => digits[i] ?? '');
    setVals(next);
    pop(Array.from(digits, (_, i) => i));
    inputs.current[Math.min(digits.length, LEN - 1)]?.focus();
    verify(next);
  };

  // لوحة المفاتيح: الأسهم بين الخانات (الصف LTR) و Backspace على خانة فاضية بيرجع للي قبلها
  const onKeyDown = (e, i) => {
    if (e.key === 'Backspace' && !vals[i]) inputs.current[i - 1]?.focus();
    else if (e.key === 'ArrowLeft') inputs.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight') inputs.current[i + 1]?.focus();
  };

  const resend = async () => {
    setError('');
    setInfo('');
    let r = { ok: false, error: 'مفيش اتصال بالسيرفر، حاول تاني' };
    try {
      const res = await fetch('/api/auth/resend-otp', { method: 'POST' });
      r = await res.json().catch(() => ({ ok: false, error: 'حصل خطأ غير متوقع' }));
    } catch {}
    if (r.restart) return router.push('/sign-up');
    if (r.ok) setInfo('بعتنالك كود جديد على بريدك.');
    else setError(r.error || 'حصل خطأ، حاول تاني');
    startCount(r.retryAfter ?? 0);
  };

  return (
    <div>
      {maskedEmail && (
        <p className="mb-5 text-center text-[13.5px] text-muted">
          الكود اتبعت على <span dir="ltr" className="font-mono font-semibold text-fg">{maskedEmail}</span>
        </p>
      )}
      <div ref={box} dir="ltr" className="flex justify-center gap-2.5" onPaste={onPaste}>
        {vals.map((v, i) => (
          <input
            key={i}
            ref={(el) => (inputs.current[i] = el)}
            value={v}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            disabled={done}
            aria-label={`الخانة ${i + 1} من ${LEN}`}
            aria-invalid={!!error}
            onChange={(e) => setAt(i, e.target.value.replace(/\D/g, '').slice(-1))}
            onKeyDown={(e) => onKeyDown(e, i)}
            onFocus={(e) => e.target.select()}
            className={`field !w-12 !px-0 text-center text-[22px] font-bold sm:!w-[52px] transition-colors ${
              v ? '!border-accent/60' : ''
            } ${done ? '!border-accent !bg-accent/10 text-accent' : ''} ${error ? '!border-err' : ''}`}
          />
        ))}
      </div>
      <p aria-live="polite" className="mt-4 min-h-5 text-center text-[13px] font-medium text-err">{error}</p>
      {info && !error && <p role="status" className="text-center text-[13px] font-medium text-muted">{info}</p>}
      {done && (
        <p role="status" className="flex items-center justify-center gap-2 text-[13px] font-medium text-accent">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path ref={tick} d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          تم التحقق بنجاح، جاري التحويل…
        </p>
      )}

      <div className="mt-5 flex justify-center">
        <button type="button" disabled={counting || done} onClick={resend} className="btn btn-ghost btn-sm disabled:cursor-not-allowed disabled:opacity-70">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className="!transform-none">
            <circle cx="12" cy="12" r="9" stroke="var(--line-2)" />
            <circle ref={ring} cx="12" cy="12" r="9" stroke="var(--accent)" className="origin-center -rotate-90" />
          </svg>
          إعادة الإرسال
          {counting && <span ref={secs} dir="ltr" className="font-mono tabular-nums text-muted">{Math.ceil(initialWait)}</span>}
        </button>
      </div>
      {devHint && <p className="mt-4 text-center text-[12px] text-faint">وضع التطوير: SMTP مش مضبوط، الكود بيتطبع في terminal السيرفر.</p>}
    </div>
  );
}
