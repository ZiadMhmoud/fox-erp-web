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
export const PLANS = [
  { id: 'basic', name: 'أساسي', desc: 'جهاز واحد', month: 399, year: 3490, life: 7990, features: ['كاشير', 'مخزون', 'عملاء ومديونيات', 'تقارير', 'ورديات'] },
  { id: 'pro', name: 'برو', desc: 'فروع ومخازن، لحد 3 أجهزة', month: 799, year: 6990, life: 15990, featured: true, features: ['فروع ومخازن', 'CRM', 'HR', 'لحد 3 أجهزة'] },
];

export const EXTRA_DEVICE = { name: 'جهاز إضافي', month: 100, year: 900, life: 2000 };

export const PLATFORMS = [
  { icon: 'windows', name: 'Windows', meta: 'Windows 10 / 11 · 64-bit', file: 'Fox-Setup-2.4.0-x64.exe', size: '96 MB', ready: true },
  { icon: 'linux', name: 'Linux', meta: 'Ubuntu 20.04+ · .deb و AppImage', file: 'Fox-2.4.0.AppImage', size: '112 MB', ready: true },
  { icon: 'phone', name: 'الموبايل', meta: 'Android و iOS · تطبيق رفيق', file: 'قريبًا', size: '', ready: false },
];

export const FAQ = [
  { q: 'كم جهاز أقدر أفعّل على ترخيص واحد؟', a: 'حسب خطتك: الأساسي جهاز واحد، وبرو لحد 3 أجهزة، وتقدر تضيف جهاز إضافي بـ 100 جنيه شهريًا. تقدر تفصل جهاز قديم من صفحة حسابك وتفعّل جهاز جديد.' },
  { q: 'إيه اللي بيحصل لو الإنترنت قطع؟', a: 'النظام بيكمّل شغل محلي كامل: فواتير ومخزون وطباعة. وأول ما الاتصال يرجع بيتزامن مع السحابة تلقائيًا بدون أي تدخل.' },
  { q: 'أقدر أجرّب قبل ما أشترك؟', a: 'أكيد، فيه 30 يوم تجربة مجانية بكل المميزات وبدون بطاقة ائتمان.' },
  { q: 'إيه متطلبات تشغيل التطبيق؟', a: 'Windows 10/11 أو Ubuntu 20.04 وما بعده، معالج ثنائي النواة و4 جيجا رام، واستهلاك موارد منخفض.' },
];

export const RELEASES = [
  { v: '2.4.0', date: '12 نوفمبر 2026', tag: 'الأحدث', items: ['مزامنة أسرع بنسبة 40% بين الفروع', 'تقرير الربحية حسب الصنف', 'دعم قارئات الباركود اللاسلكية'] },
  { v: '2.3.2', date: '28 أكتوبر 2026', tag: 'إصلاحات', items: ['إصلاح طباعة الإيصالات الحرارية 58mm', 'تحسين استقرار التشغيل بعد وضع السكون'] },
  { v: '2.3.0', date: '03 أكتوبر 2026', tag: 'ميزات', items: ['أوامر تحويل مخزون بين الفروع', 'سجل تدقيق لكل تعديل على الفواتير', 'واجهة جديدة للتقارير'] },
  { v: '2.2.0', date: '09 سبتمبر 2026', tag: 'ميزات', items: ['وضع الأوفلاين الكامل', 'تصدير Excel لكل الجداول'] },
  { v: '2.1.0', date: '14 أغسطس 2026', tag: 'أداء', items: ['تقليل استهلاك الذاكرة إلى النصف', 'تسريع فتح الفواتير الكبيرة'] },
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
