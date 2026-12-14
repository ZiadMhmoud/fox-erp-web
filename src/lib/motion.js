// المصدر الوحيد لتوقيتات وحركات الموقع. أي رقم جديد يتضاف هنا مش في الـ components.
// shortcut: قيم View Transitions في globals.css (--m-vt-*) نسخة من dur هنا، حدّثهم مع بعض.
export const MOTION = {
  ease: { out: 'power3.out', inOut: 'power2.inOut', soft: 'expo.out', pop: 'back.out(1.7)' },
  // ui = حركات Profile/Admin (≤ 300ms)
  dur: { ui: 0.28, fast: 0.45, base: 0.8, slow: 1.2, count: 1.6 },
  stagger: { tight: 0.05, base: 0.09, loose: 0.14 },
  dist: { sm: 12, md: 32, lg: 56 },
  blur: 6,
  start: 'top 88%',
  story: {
    scrub: 0.5,
    stepDur: 0.4,
    drawDur: 1,
    drawStagger: 0.12,
    popDur: 0.6,
    popStagger: 0.05,
    popDelay: 0.1,
    fadeDur: 0.8,
    fadeDelay: 0.4,
    cardDimOpacity: 0.55, // 0.35 كان بيخلّي نص اللوحات غير النشطة مش مقروء
    cardScale: 0.98,
    mobileStart: 'top 75%',
    verticalPinPerStep: 500,
  },
  // ديمو "قطّع النت": ثواني التتابع التلقائي الأول + المزامنة
  demo: {
    start: 'top 65%',
    autoLead: 0.4,
    cutLead: 0.8,
    invoiceGap: 1.1,
    restoreGap: 1.5,
    syncLead: 0.3,
    syncStagger: 0.5,
    checkDur: 0.5,
    checkStagger: 0.12,
  },
  celebration: {
    discDur: 0.4,
    ringDur: 0.55,
    tickDur: 0.35,
    ringStart: 0.1,
    tickStart: 0.45,
    textStart: 0.55,
    stepsStart: 0.75,
    stepDur: 0.45,
    stepStagger: 0.12,
    stepY: 16,
    titleDelay: 0.55,
    markDelay: 0.25,
    markDur: 0.3,
    pulseDur: 0.7,
    pulseScale: 1.25,
    pulseAlpha: 0.6,
    // confetti مرة واحدة، وبيخلص قبل ~2.7s
    confettiDelay: 0.45,
    confettiRise: 0.6,
    confettiFall: 1.2,
  },
  authStory: {
    interval: 4.5,
    transitionDur: 0.45,
    drawDur: 0.9,
    popDur: 0.5,
  },
  pricing: {
    featuresStagger: 0.06,
    drawDur: 0.45,
    rollDur: 0.38,
    popDur: 0.42,
    borderSpinDur: 8,
  },
  // صفحة التحميل: زرار التحميل (حلقة ثم علامة صح ثم انتقال، المجموع ≤ ~700ms) + رسم أيقونة المنصة + شارة "جهازك"
  download: {
    ringDur: 0.38,
    tickDur: 0.2,
    goDelay: 0.04,
    iconDur: 0.9,
    badgeDelay: 0.5,
  },
  support: {
    shakeDur: 0.45,
    foldDur: 0.5,
    drawDur: 0.6,
    pulseDur: 2,
  },
  // فورمات الدخول/التسجيل/OTP
  authForm: {
    spinMin: 0.45,
    spinDur: 0.8,
    checkDur: 0.3,
    goDelay: 0.15,
    arc: '0% 28%',
    otpGo: 0.7,
    otpPopStagger: 0.05,
    resendSeconds: 30,
  },
  // لوحة الإدارة (variant ui: كل حاجة ≤ 300ms، بدون blur)
  admin: {
    fadeOut: 0.1, // صفوف الجدول اللي بتختفي
    flip: 0.18, // الباقية بتتحرك لمكانها (المجموع مع fadeOut = 0.28s)
    fadeIn: 0.15,
    emptyDur: 0.2,
    skelFade: 0.18, // crossfade من الـ skeleton للمحتوى
    tipFollow: 0.2,
    tipFade: 0.12,
    arrowDist: 8,
    arrowDur: 0.28,
  },
  releases: {
    rollDur: 0.7,
    popDur: 0.35,
    dotGlowSize: 16,
  },
};

// شروط gsap.matchMedia (بتتحول لأعلام في useMotion)
export const MQ = {
  full: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  fine: '(hover: hover) and (pointer: fine)',
  // pin/scrub للشاشات العريضة بماوس بس: تابلت اللمس (حتى لو 1024+) بياخد النسخة العادية (كل خطوة عند دخولها الشاشة)
  desktop: '(min-width: 1024px) and (hover: hover) and (pointer: fine)',
};

// +1 لو الصفحة RTL (الاتجاه "start" = يمين). استدعيها داخل effect فقط.
export const inlineSign = () =>
  typeof document !== 'undefined' && getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1;

export const fmt = (n) => Math.round(n).toLocaleString('en-US');
