'use client';

import PinnedStory from '@/components/motion/PinnedStory';

// رسومات SVG لكل لوحة. data-draw = مسار بيترسم، data-pop = شكل بيظهر بـ scale، data-fade = fade.
const D = { pathLength: 1, strokeDasharray: 1 };
const VISUALS = [
  // المخزون: شبكة صناديق، واحد منها تنبيه نقص
  <svg key="v1" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2">
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} data-pop className={`fb ${i === 6 ? 'fill-accent stroke-accent' : 'fill-surface stroke-muted'}`} x={30 + (i % 4) * 90} y={30 + Math.floor(i / 4) * 85} width="74" height="68" rx="10" />
    ))}
    <path data-draw {...D} d="M30 280h340" className="stroke-accent" />
  </svg>,
  // الفواتير: إيصال بيترسم + سطور
  <svg key="v2" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path data-draw {...D} d="M120 20h160v250l-20-14-20 14-20-14-20 14-20-14-20 14-20-14-20 14z" className="fill-surface stroke-fg" />
    {[70, 105, 140, 175].map((y, i) => (
      <path key={y} data-draw {...D} d={`M146 ${y}h${i % 2 ? 70 : 108}`} className="stroke-muted" />
    ))}
    <path data-draw {...D} d="M146 215h108" className="stroke-accent" strokeWidth="4" />
    <circle data-pop className="fb fill-accent stroke-none" cx="300" cy="60" r="12" />
  </svg>,
  // المزامنة: عقد متصلة بسحابة
  <svg key="v3" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2">
    {[[60, 230], [200, 250], [340, 230]].map(([x, y], i) => (
      <path key={i} data-draw {...D} d={`M${x} ${y}L200 90`} className="stroke-muted" />
    ))}
    <circle data-pop className="fb fill-accent stroke-none" cx="200" cy="80" r="36" />
    {[[60, 230], [200, 250], [340, 230]].map(([x, y], i) => (
      <rect key={i} data-pop className="fb fill-surface stroke-fg" x={x - 28} y={y - 20} width="56" height="40" rx="8" />
    ))}
  </svg>,
  // التقارير: خط بياني بيترسم + نقاط
  <svg key="v4" viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2">
    <path data-draw {...D} d="M30 20v250h340" className="stroke-muted" />
    <path data-fade d="M30 230L100 180L170 200L240 110L310 70L370 40V270H30z" className="fill-accent/20 stroke-none" />
    <path data-draw {...D} d="M30 230L100 180L170 200L240 110L310 70L370 40" className="stroke-accent" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    {[[100, 180], [170, 200], [240, 110], [310, 70]].map(([x, y]) => (
      <circle key={x} data-pop className="fb fill-surface stroke-accent" strokeWidth="3" cx={x} cy={y} r="8" />
    ))}
  </svg>,
];

const PANELS = [
  { no: '01', tag: 'المخزون', title: 'مخزون بيتحرك لحظيًا', text: 'تابع كل صنف في كل مستودع، وتنبيه ذكي قبل ما الكمية تخلص.', kpi: ['تنبيه', 'قبل ما الصنف يخلص'] },
  { no: '02', tag: 'الفواتير', title: 'فاتورة في ثواني', text: 'إصدار وطباعة ومرتجعات مربوطة بالفاتورة الأصلية، حتى من غير إنترنت.', kpi: ['أوفلاين', 'الفاتورة بتتسجّل حتى لو النت قطع'] },
  { no: '03', tag: 'المزامنة', title: 'مزامنة من غير تعارض', text: 'كل الفروع بتتزامن مع السحابة أول ما الاتصال يرجع، من غير تدخل يدوي.', kpi: ['تلقائية', 'من غير ما حد يضغط حاجة'] },
  { no: '04', tag: 'التقارير', title: 'تقارير تقرّر بيها', text: 'أرباح وتدفقات نقدية ومقارنات بالفترات، وتصدير فوري لـ Excel وPDF.', kpi: ['Excel / PDF', 'تصدير للتقارير'] },
];

const STEPS = PANELS.map((p, i) => ({
  ...p,
  visual: VISUALS[i],
}));

export default function Showcase() {
  return (
    <PinnedStory
      id="showcase"
      mode="horizontal"
      steps={STEPS}
      eyebrow="/ STORYTELLING · PRODUCT TOUR"
      title="أربع أدوات، نظام واحد متكامل"
    />
  );
}
