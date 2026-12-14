// محتوى الموقع (نصوص وبيانات تجريبية). الصفحات Server Components بتقرأ منه مباشرة.
export const BRAND = { name: 'Fox', tag: 'ERP' };

export const NAV = [
  { href: '/#features', label: 'المميزات' },
  { href: '/pricing', label: 'الأسعار' },
  { href: '/download', label: 'التحميل' },
  { href: '/release-notes', label: 'الإصدارات' },
  { href: '/docs', label: 'التوثيق' },
  { href: '/support', label: 'الدعم' },
];

export const FEATURES = [
  { icon: 'box', title: 'مخزون متعدد المستودعات', text: 'متابعة لحظية للأصناف والباركود وتواريخ الصلاحية، وتنبيه قبل نفاد الكمية.' },
  { icon: 'receipt', title: 'فواتير ونقطة بيع', text: 'إصدار وطباعة الفواتير، مرتجعات واستبدال مربوطة بالفاتورة الأصلية.' },
  { icon: 'chart', title: 'تقارير ولوحات قرار', text: 'أرباح وخسائر وتدفقات نقدية برسوم واضحة، وتصدير فوري إلى Excel وPDF.' },
  { icon: 'cloud', title: 'يشتغل أوفلاين', text: 'كمّل البيع من غير إنترنت، والمزامنة بتحصل لوحدها لما الاتصال يرجع.' },
  { icon: 'users', title: 'أدوار وصلاحيات', text: 'حدّد مين يشوف إيه لكل فرع ومستودع، مع سجل كامل لكل تعديل.' },
  { icon: 'shield', title: 'أمان على مستوى البنوك', text: 'تشفير للبيانات في النقل والتخزين، ونسخ احتياطي يومي تلقائي.' },
];

export const STEPS = [
  { icon: 'key', title: 'فعّل ترخيصك', text: 'نزّل التطبيق وفعّله بمفتاح الترخيص في أقل من دقيقة، على أي جهاز من أجهزتك.' },
  { icon: 'receipt', title: 'ابدأ البيع فورًا', text: 'سجّل الفواتير وحرّك المخزون حتى من غير إنترنت، كل شيء بيتحفظ محليًا بأمان.' },
  { icon: 'cloud', title: 'تتزامن لوحدها', text: 'أول ما الاتصال يرجع، كل الفروع بتتزامن مع السحابة بدون تعارض أو تدخل يدوي.' },
  { icon: 'chart', title: 'خد قرارك بالأرقام', text: 'تقارير مباشرة عن المبيعات والربحية والمخزون، متاحة للمالك من أي مكان.' },
];

// الأسعار بالجنيه، لكل جهاز كاشير. month / year / life = شهري / سنوي / مدى الحياة.
// اشتراك واحد بس (من غير باقات). اسم الاشتراك لازم يطابق PLAN_NAME في schemas.js (بيتسجّل على الترخيص).
export const PLANS = [
  { id: 'standard', name: 'الاشتراك العادي', desc: 'جهاز كاشير واحد', month: 399, year: 3490, life: 7990, featured: true, features: ['كاشير', 'مخزون', 'عملاء ومديونيات', 'تقارير', 'ورديات'] },
];

export const EXTRA_DEVICE = { name: 'جهاز إضافي', month: 100, year: 900, life: 2000 };

export const PLATFORMS = [
  { icon: 'windows', name: 'Windows', meta: 'Windows 10 / 11 · 64-bit', file: 'Fox-Setup-1.0.9-x64.exe', size: '279 MB', ready: true },
  { icon: 'linux', name: 'Linux', meta: 'Ubuntu 20.04+ · AppImage', file: 'Fox-1.0.8.AppImage', size: '112 MB', ready: true },
  { icon: 'phone', name: 'الموبايل', meta: 'Android و iOS · تطبيق رفيق', file: 'قريبًا', size: '', ready: false },
];

export const FAQ = [
  { q: 'كم جهاز أقدر أفعّل على ترخيص واحد؟', a: 'الاشتراك بيشمل جهاز كاشير واحد، وتقدر تضيف جهاز إضافي بـ 100 جنيه شهريًا. تقدر تفصل جهاز قديم من صفحة حسابك وتفعّل جهاز جديد.' },
  { q: 'إيه اللي بيحصل لو الإنترنت قطع؟', a: 'النظام بيكمّل شغل محلي كامل: فواتير ومخزون وطباعة. وأول ما الاتصال يرجع بيتزامن مع السحابة تلقائيًا بدون أي تدخل.' },
  { q: 'أقدر أجرّب قبل ما أشترك؟', a: 'أكيد، فيه 30 يوم تجربة مجانية بكل المميزات وبدون بطاقة ائتمان.' },
  { q: 'إيه متطلبات تشغيل التطبيق؟', a: 'Windows 10/11 أو Ubuntu 20.04 وما بعده، معالج ثنائي النواة و4 جيجا رام، واستهلاك موارد منخفض.' },
];

export const RELEASES = [
  { v: '1.0.8', date: '13 ديسمبر 2026', tag: 'الأحدث', items: ['إعادة تصميم صندوق الدليفري', 'تحسينات على قارئ الباركود من الموبايل'] },
  { v: '1.0.7', date: '13 ديسمبر 2026', tag: 'ميزات', items: ['رقم الإصدار ظاهر في شريط الكاشير', 'صفحة التحديثات في القائمة الجانبية'] },
  { v: '1.0.6', date: '13 ديسمبر 2026', tag: 'إصلاحات', items: ['تحسينات في الاستقرار والتغليف'] },
  { v: '1.0.5', date: '13 ديسمبر 2026', tag: 'إصلاحات', items: ['تحسينات في الاستقرار والتغليف'] },
  { v: '1.0.4', date: '13 ديسمبر 2026', tag: 'ميزات', items: ['صفحة التحديثات: رسائل خطأ واضحة وسجل الإصدارات محفوظ', 'مزامنة السحابة تشمل الجداول الأساسية والصور واسترجاع النسخة'] },
  { v: '1.0.3', date: '18 نوفمبر 2026', tag: 'ميزات', items: ['طباعة الإيصالات على الرول', 'مزامنة جداول أكتر مع السحابة', 'نسخ احتياطي خارج الجهاز'] },
];

export { SECTORS as DOCS } from './sectors';

// قنوات التواصل الحقيقية من .env (NEXT_PUBLIC_*): القناة اللي مالهاش قيمة بتختفي بدل ما نعرض رقم أو إيميل وهمي.
const WA = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, ''); // رقم دولي بدون + (مثال 201001234567)
const MAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '';
const PHONE = (process.env.NEXT_PUBLIC_PHONE || '').replace(/\D/g, ''); // رقم الاتصال
const local = (n) => (n.startsWith('20') ? '0' + n.slice(2) : n); // 2012... -> 012...
export const CONTACT = { whatsapp: WA, email: MAIL, phone: PHONE, vodafone: (process.env.NEXT_PUBLIC_VODAFONE_CASH || '').replace(/\D/g, '') };

export const SUPPORT = [
  WA && { icon: 'chat', title: 'واتساب', text: 'كلّمنا في الاشتراك أو التفعيل أو أي مشكلة، وبنرد على مدار 24 ساعة', cta: 'ابدأ محادثة', href: `https://wa.me/${WA}` },
  PHONE && { icon: 'phone', title: 'اتصال', text: 'مكالمة مباشرة، على مدار 24 ساعة', cta: local(PHONE), href: `tel:+${PHONE}` },
  MAIL && { icon: 'mail', title: 'البريد الإلكتروني', text: 'بنرد خلال 24 ساعة عمل', cta: MAIL, href: `mailto:${MAIL}` },
  { icon: 'book', title: 'مركز التوثيق', text: 'شروحات خطوة بخطوة لكل ميزة', cta: 'افتح التوثيق', href: '/docs' },
].filter(Boolean);
