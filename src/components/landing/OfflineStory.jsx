'use client';

import { useRef } from 'react';
import Reveal from '@/components/motion/Reveal';
import SplitHeading from '@/components/motion/SplitHeading';
import { gsap, ScrollTrigger, ready, useMotion } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';

// رسم واحد بيحكي قصة الفاتورة لما النت يقطع. الـ SVG نفسه بيمثّل الحالة النهائية (من غير JS أو مع reduced-motion بتظهر كده)،
// والـ timeline بيرجّعه للبداية وبيشغّله: السكرول بيحرّكه على الديسكتوب، وعلى الموبايل بيتشغّل مرة لما يظهر.
const BEATS = [
  { no: '01', t: 'بتبيع عادي', d: 'الفاتورة بتتسجّل وبتتطبع، وبتتبعت للسحابة.' },
  { no: '02', t: 'النت قطع', d: 'الخط وقع. مفيش رسالة خطأ ولا شاشة بتلف، والكاشير بيكمّل.' },
  { no: '03', t: 'الفاتورة محفوظة عندك', d: 'كل فاتورة بتتخزّن على جهازك في نفس اللحظة. ما فيش حاجة بتضيع ولا بتستنى النت.' },
  { no: '04', t: 'النت رجع', d: 'الفواتير اللي استنّت بتتبعت لوحدها والفروع تشوفها، من غير ما حد يضغط حاجة.' },
];

// pathLength = 100 (مش 1): GSAP بيقرّب قيم strokeDashoffset لأرقام صحيحة، فالكسور ما بتتطبّقش.
const D = { pathLength: 100, strokeDasharray: 100 };
const RECEIPT = 'M0 0h40v52l-6.7-4.5-6.6 4.5-6.7-4.5-6.6 4.5-6.7-4.5L0 52z';
const RECEIPTS = [{ x: 580, y: 70, r: -5 }, { x: 618, y: 62, r: 3 }, { x: 656, y: 72, r: -2 }];
const CLOUD = 'M7 18a4 4 0 01-.5-8A6 6 0 0118 9.5 4.3 4.3 0 0117.5 18H7z';
const PACKET_DX = -290; // من حافة الكاشير لحافة السحابة
const PIN_LENGTH = 2400; // مسافة السكرول المثبّتة على الديسكتوب
const CUT = 35; // اللي بيتسحب من كل نص من الخط لما النت يقطع (من 100)

function Scene() {
  return (
    <svg viewBox="0 0 760 450" className="h-auto w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="رسم يوضح فاتورة بتتحفظ على الجهاز لما النت يقطع وبتتزامن لما يرجع">
      {/* الفروع: خطوط من السحابة */}
      <path data-s-bl {...D} d="M183 238L114 142" className="stroke-line-2" strokeWidth="2" />
      <path data-s-bl {...D} d="M183 292L114 388" className="stroke-line-2" strokeWidth="2" />
      {[{ y: 92, n: 1 }, { y: 380, n: 2 }].map((b) => (
        <g key={b.n} data-s-br>
          <rect x="30" y={b.y} width="84" height="58" rx="9" className="fill-surface stroke-line-2" strokeWidth="2" />
          <text x="72" y={b.y + 34} textAnchor="middle" className="fill-muted text-[14px]">فرع {b.n}</text>
          <g transform={`translate(108 ${b.y})`}>
            <g data-s-bt className="fb">
              <circle r="11" className="fill-accent" />
              <path d="M-5 0l4 4 7-8" className="stroke-on-accent" strokeWidth="2.5" />
            </g>
          </g>
        </g>
      ))}

      {/* السحابة */}
      <g data-s-cloud className="fb">
        <circle cx="208" cy="265" r="38" className="fill-surface stroke-accent" strokeWidth="2.5" />
        <path d={CLOUD} transform="translate(190 247) scale(1.5)" className="stroke-fg" strokeWidth="1.4" />
      </g>
      <text x="208" y="322" textAnchor="middle" className="fill-muted text-[14px]">السحابة</text>

      {/* الخط بين الكاشير والسحابة: نصين بيتسحبوا لما النت يقطع */}
      <path data-s-link {...D} d="M550 265H398" className="stroke-fg" strokeWidth="2" />
      <path data-s-link {...D} d="M246 265H398" className="stroke-fg" strokeWidth="2" />
      <g data-s-brk className="fb" opacity="0">
        <path d="M389 252l18 26M407 252l-18 26" className="stroke-err" strokeWidth="3" />
      </g>

      {/* "على جهازك": الفواتير بتطلع من الكاشير وتتحط هنا */}
      <g data-s-box>
        <rect x="570" y="40" width="140" height="110" rx="10" className="stroke-line-2" strokeWidth="2" strokeDasharray="6 6" />
        <text x="640" y="28" textAnchor="middle" className="fill-muted text-[14px]">على جهازك</text>
      </g>
      {RECEIPTS.map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y}) rotate(${r.r} 20 26)`}>
          <g data-s-rc>
            <path d={RECEIPT} className="fill-surface stroke-fg" strokeWidth="2" />
            <path d="M8 12h24M8 22h15" className="stroke-muted" strokeWidth="2" />
            <path data-s-chk {...D} d="M11 36l5 5 12-13" className="stroke-accent" strokeWidth="3" />
          </g>
        </g>
      ))}

      {/* الكاشير */}
      <rect x="550" y="170" width="180" height="190" rx="14" className="fill-surface stroke-fg" strokeWidth="2" />
      <path d="M600 170h80" className="stroke-fg" strokeWidth="6" />
      <rect x="566" y="190" width="148" height="110" rx="8" className="fill-bg stroke-line-2" strokeWidth="2" />
      <path data-s-scr {...D} d="M580 222h62M580 238h44" className="stroke-muted" strokeWidth="2" />
      <path data-s-scr2 {...D} d="M580 254h54" className="stroke-muted" strokeWidth="2" />
      <path data-s-scr {...D} d="M580 282h84" className="stroke-accent" strokeWidth="4" />
      <circle data-s-on cx="702" cy="206" r="4" className="fill-accent" />
      <circle data-s-off cx="702" cy="206" r="4" className="fill-err" opacity="0" />
      {/* الصفحة RTL: "start" هو الحافة اليمين، فالنص بيمتد شمال النقطة */}
      <text data-s-on x="692" y="210" textAnchor="start" className="fill-muted text-[11px]">متصل</text>
      <text data-s-off x="692" y="210" textAnchor="start" className="fill-err text-[11px]" opacity="0">مفيش نت</text>
      <path d="M572 320h24M608 320h24M644 320h24M680 320h24M572 338h24M608 338h24M644 338h24M680 338h24" className="stroke-line-2" strokeWidth="5" />
      <text x="640" y="392" textAnchor="middle" className="fill-muted text-[14px]">الكاشير</text>

      {/* الفاتورة وهي بتتبعت */}
      {[0, 1, 2].map((i) => (
        <rect key={i} data-s-pk x="543" y="261" width="14" height="8" rx="3" className="fill-accent" opacity="0" />
      ))}
    </svg>
  );
}

export default function OfflineStory() {
  const root = useRef(null);

  useMotion(
    (c) => {
      const el = root.current;
      if (!el) return;
      ready(el);
      const q = gsap.utils.selector(el);
      const beats = q('[data-beat]');
      const setBeat = (i) => beats.forEach((b, k) => (k === i ? b.setAttribute('data-active', '') : b.removeAttribute('data-active')));

      // مع reduced-motion: الرسم بحالته النهائية وكل الخطوات ظاهرة
      if (!c.full) {
        beats.forEach((b) => b.setAttribute('data-active', ''));
        return;
      }

      const scr = q('[data-s-scr]');
      const scr2 = q('[data-s-scr2]');
      const box = q('[data-s-box]');
      const rc = q('[data-s-rc]');
      const chk = q('[data-s-chk]');
      const pk = q('[data-s-pk]');
      const link = q('[data-s-link]');
      const brk = q('[data-s-brk]');
      const on = q('[data-s-on]');
      const off = q('[data-s-off]');
      const cloud = q('[data-s-cloud]');
      const bl = q('[data-s-bl]');
      const br = q('[data-s-br]');
      const bt = q('[data-s-bt]');
      const rule = q('[data-rule]')[0];

      // الحالة الأولى: كاشير فاضي، الخط شغّال، الفروع باهتة
      gsap.set([scr, scr2, chk, bl], { strokeDashoffset: 100 });
      gsap.set(box, { opacity: 0 });
      gsap.set(rc, { y: 120, opacity: 0 });
      gsap.set(br, { opacity: 0.3 });
      gsap.set(bt, { scale: 0 });
      gsap.set(brk, { opacity: 1, scale: 0 });

      const send = (tl, i, at) => {
        tl.set(pk[i], { opacity: 1 }, at)
          .to(pk[i], { x: PACKET_DX, duration: 0.4, ease: 'none' }, at)
          .to(pk[i], { opacity: 0, duration: 0.08 }, at + 0.32)
          .to(chk[i], { strokeDashoffset: 0, duration: 0.15 }, at + 0.35);
      };
      const pulse = (tl, at) => tl.to(cloud, { scale: 1.1, duration: 0.12, yoyo: true, repeat: 1 }, at);
      const swapDot = (tl, goOff, at) => {
        tl.to(off, { opacity: goOff ? 1 : 0, duration: 0.2 }, at).to(on, { opacity: goOff ? 0 : 1, duration: 0.2 }, at);
      };

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
      // 01 بتبيع عادي
      tl.to(scr, { strokeDashoffset: 0, duration: 0.5, stagger: 0.1 }, 0)
        .to(box, { opacity: 1, duration: 0.3 }, 0.1)
        .to(rc[0], { y: 0, opacity: 1, duration: 0.5 }, 0.35);
      send(tl, 0, 0.55);
      pulse(tl, 0.93);
      // 02 النت قطع (الشاشة بتكمّل)
      tl.fromTo(link, { strokeDashoffset: 0 }, { strokeDashoffset: CUT, duration: 0.4, immediateRender: false }, 1)
        .to(brk, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 1.25)
        .to(scr2, { strokeDashoffset: 0, duration: 0.4 }, 1.5);
      swapDot(tl, true, 1);
      // 03 الفواتير بتتحفظ على الجهاز
      tl.to(rc[1], { y: 0, opacity: 1, duration: 0.45 }, 2.05).to(rc[2], { y: 0, opacity: 1, duration: 0.45 }, 2.5);
      // 04 النت رجع
      tl.fromTo(link, { strokeDashoffset: CUT }, { strokeDashoffset: 0, duration: 0.35, immediateRender: false }, 3).to(brk, { scale: 0, duration: 0.2 }, 3);
      swapDot(tl, false, 3);
      send(tl, 1, 3.3);
      send(tl, 2, 3.58);
      pulse(tl, 3.95);
      tl.to(bl, { strokeDashoffset: 0, duration: 0.3, stagger: 0.1 }, 4)
        .to(br, { opacity: 1, duration: 0.3 }, 4)
        .to(bt, { scale: 1, duration: 0.3, stagger: 0.1, ease: 'back.out(2)' }, 4.25);

      const sync = () => {
        const t = tl.time();
        setBeat(t < 1 ? 0 : t < 2 ? 1 : t < 3 ? 2 : 3);
        if (rule) gsap.set(rule, { scaleY: tl.progress() });
      };
      tl.eventCallback('onUpdate', sync);
      sync();

      if (c.desktop) {
        ScrollTrigger.create({ trigger: el, start: 'top top', end: `+=${PIN_LENGTH}`, pin: true, scrub: MOTION.story.scrub, animation: tl, invalidateOnRefresh: true });
      } else {
        ScrollTrigger.create({ trigger: q('[data-s-scene]')[0], start: MOTION.story.mobileStart, once: true, onEnter: () => tl.timeScale(0.85).play() });
      }
    },
    root,
  );

  return (
    <section ref={root} data-m="" className="container-x relative py-24 lg:flex lg:min-h-screen lg:items-center lg:py-16">
      <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <Reveal as="span" className="eyebrow" dir="ltr">/ OFFLINE</Reveal>
          <SplitHeading by="words" className="mt-4 text-[clamp(32px,4vw,56px)] font-bold leading-tight">
            إيه اللي بيحصل لفاتورتك لما النت يقطع؟
          </SplitHeading>

          <ol className="relative mt-10">
            <span aria-hidden="true" className="absolute inset-y-1 start-0 w-px bg-line-2" />
            <span data-rule aria-hidden="true" className="absolute inset-y-1 start-0 w-px origin-top bg-accent" style={{ transform: 'scaleY(0)' }} />
            {BEATS.map((b) => (
              <li key={b.no} data-beat className="group py-3 ps-7 opacity-40 transition-opacity duration-300 data-[active]:opacity-100">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[12px] text-faint transition-colors duration-300 group-data-[active]:text-accent" dir="ltr">{b.no}</span>
                  <h3 className="text-[19px] font-bold leading-snug">{b.t}</h3>
                </div>
                <p className="mt-1 max-w-md text-[15px] leading-7 text-muted">{b.d}</p>
              </li>
            ))}
          </ol>
        </div>

        <div data-s-scene>
          <Scene />
          <p className="mt-3 text-center text-[12.5px] text-faint">رسم توضيحي للفكرة، مش لقطة من التطبيق.</p>
        </div>
      </div>
    </section>
  );
}
