'use client';

import PinnedStory from '@/components/motion/PinnedStory';
import SplitHeading from '@/components/motion/SplitHeading';
import Reveal from '@/components/motion/Reveal';

const D = { pathLength: 1, strokeDasharray: 1 };

const VISUALS = [
  // 1. حمّل: سهم تحميل وصينية وتأثير نبض
  <svg key="s1" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path data-draw {...D} d="M80 190v40h240v-40" className="stroke-line-2" strokeWidth="3" />
    <path data-draw {...D} d="M200 50v120" className="stroke-accent" strokeWidth="4" />
    <path data-draw {...D} d="M160 130l40 40 40-40" className="stroke-accent" strokeWidth="4" />
    <circle data-pop className="fb fill-accent stroke-none" cx="200" cy="50" r="10" />
    <path data-draw {...D} d="M110 250h180" className="stroke-line-2" strokeWidth="3" />
    <path data-fade d="M110 250h120" className="stroke-accent-2" strokeWidth="3" />
  </svg>,

  // 2. ثبّت: نافذة تثبيت وتأكيد
  <svg key="s2" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect data-draw {...D} x="70" y="40" width="260" height="220" rx="12" className="stroke-line-2" />
    <path data-draw {...D} d="M70 85h260" className="stroke-line-2" />
    <circle data-pop className="fb fill-err stroke-none" cx="95" cy="62" r="5" />
    <circle data-pop className="fb fill-accent-2 stroke-none" cx="112" cy="62" r="5" />
    <circle data-pop className="fb fill-ok stroke-none" cx="129" cy="62" r="5" />
    <circle data-pop className="fb fill-accent/15 stroke-accent" cx="200" cy="140" r="32" strokeWidth="3" />
    <path data-draw {...D} d="M185 140l10 10 20-20" className="stroke-accent" strokeWidth="3" />
    <path data-draw {...D} d="M110 205h180" className="stroke-line-2" strokeWidth="2" />
    <path data-draw {...D} d="M110 205h130" className="stroke-accent" strokeWidth="4" />
    <path data-fade d="M110 230h80" className="stroke-muted" />
  </svg>,

  // 3. فعّل: درع حماية ومفتاح ترخيص
  <svg key="s3" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path data-draw {...D} d="M200 40 L285 80 V165 C285 220 200 260 200 260 C200 260 115 220 115 165 V80 Z" className="stroke-line-2" strokeWidth="2.5" />
    <circle data-pop className="fb fill-accent/20 stroke-accent" cx="200" cy="115" r="26" strokeWidth="3" />
    <circle data-pop className="fb fill-accent-2 stroke-none" cx="200" cy="115" r="8" />
    <path data-draw {...D} d="M200 141v65" className="stroke-accent" strokeWidth="4" />
    <path data-draw {...D} d="M200 175h22" className="stroke-accent" strokeWidth="3" />
    <path data-draw {...D} d="M200 195h16" className="stroke-accent" strokeWidth="3" />
    <path data-fade d="M165 240h70" className="stroke-ok" strokeWidth="2" />
  </svg>,
];

const STEPS = [
  {
    no: '01',
    tag: 'حمّل',
    title: 'حمّل النسخة المتوافقة مع نظامك',
    text: 'اختر Windows أو Linux بحجم خفيف (أقل من 85 ميجابايت) وتحميل مباشر وسريع.',
    kpi: ['< 85MB', 'حجم ملف التثبيت'],
    visual: VISUALS[0],
  },
  {
    no: '02',
    tag: 'ثبّت',
    title: 'تثبيت بنقرة واحدة في ثواني',
    text: 'المثبّت الذكي يجهّز قاعدة البيانات المحلية وكل التبعيات تلقائيًا بدون خطوات معقدة.',
    kpi: ['~30s', 'متوسط زمن التثبيت'],
    visual: VISUALS[1],
  },
  {
    no: '03',
    tag: 'فعّل',
    title: 'فعّل بمفتاح الترخيص وابدأ فورًا',
    text: 'انسخ مفتاح الترخيص من لوحة التحكم، ألصقه داخل التطبيق، واستمتع بكامل المزايا حتى أوفلاين.',
    kpi: ['100%', 'جاهزية للعمل أوفلاين'],
    visual: VISUALS[2],
  },
];

export default function DownloadSteps() {
  return (
    <PinnedStory
      id="download-steps"
      mode="vertical"
      line
      steps={STEPS}
      renderHeader={() => (
        <div className="container-x mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal as="span" className="eyebrow" dir="ltr">/ GETTING STARTED · 3 STEPS</Reveal>
            <SplitHeading by="words" className="mt-2 text-[32px] font-bold leading-tight sm:text-[46px]">
              ثلاث خطوات وتبدأ شغلك
            </SplitHeading>
          </div>
          <div className="hidden text-end lg:block" dir="ltr">
            <div className="font-mono text-[52px] font-bold leading-none">
              <span data-count>01</span>
              <span className="text-faint">/03</span>
            </div>
          </div>
        </div>
      )}
    />
  );
}
