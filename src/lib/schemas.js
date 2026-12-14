import { z } from 'zod';
import { REFERRALS } from './referral';
import { MAX_PASSWORD_BYTES } from './password';

// كل مدخلات الـ API بتعدّي من هنا: نوع صارم (string بس، يعني {"$ne":null} مرفوض)، أطوال، وحقول مجهولة مرفوضة (.strict)
// عشان محدش يبعت role أو id أو أي حقل زيادة (mass assignment).

// الاسم: من غير < > أو رموز تحكم (XSS مخزّن لو اتعرض في مكان بدون escaping مستقبلًا)
const name = z
  .string({ error: 'اكتب اسمك' })
  .trim()
  .min(2, 'اكتب اسمك')
  .max(80, 'الاسم طويل قوي')
  .regex(/^[^<>\u0000-\u001f\u007f]+$/, 'الاسم فيه رموز غير مسموحة');

const email = z
  .string({ error: 'اكتب بريد إلكتروني صحيح' })
  .trim()
  .toLowerCase()
  .max(254, 'اكتب بريد إلكتروني صحيح')
  .pipe(z.email({ error: 'اكتب بريد إلكتروني صحيح' }));

const next = z.string().max(300).optional();

export const signUpSchema = z
  .object({
    name,
    email,
    password: z
      .string({ error: 'كلمة المرور 8 حروف على الأقل' })
      .min(8, 'كلمة المرور 8 حروف على الأقل')
      .refine((p) => Buffer.byteLength(p) <= MAX_PASSWORD_BYTES, 'كلمة المرور طويلة قوي، اختصرها شوية'),
    referral: z.enum(REFERRALS, { error: 'اختار من أين عرفت Fox' }),
    next,
  })
  .strict();

export const signInSchema = z
  .object({
    email,
    password: z.string({ error: 'اكتب كلمة المرور' }).min(1).max(256),
    next,
  })
  .strict();

export const verifyOtpSchema = z.object({ code: z.string({ error: 'اكتب الكود كامل (6 أرقام)' }).regex(/^\d{6}$/, 'اكتب الكود كامل (6 أرقام)') }).strict();

export const downloadQuerySchema = z.object({
  platform: z.enum(['Windows', 'Linux'], { error: 'منصة غير مدعومة' }),
  check: z.enum(['1']).optional(),
});

export const contactSchema = z
  .object({
    name: z.string().trim().max(80, 'الاسم طويل قوي').regex(/^[^<>\u0000-\u001f\u007f]*$/, 'الاسم فيه رموز غير مسموحة').optional(),
    email,
    msg: z.string({ error: 'اكتب رسالتك' }).trim().min(10, 'الرسالة قصيرة، اشرح مشكلتك بتفصيل أكتر شوية').max(2000, 'الرسالة طويلة قوي'),
  })
  .strict();

export const revalidateQuerySchema = z.object({ tag: z.string().regex(/^[a-z0-9-]{1,40}$/, 'tag غير صحيح') });

// رسائل zod الافتراضية (إنجليزي) بتتحوّل لرسالة عامة؛ رسائلنا العربي بتعدّي زي ما هي
const arabic = (m) => (m && /[؀-ۿ]/.test(m) ? m : 'بيانات غير صحيحة');

// بيرجّع { ok:true, data } أو { ok:false, error } (أول رسالة بس، بالعربي)
export function parse(schema, input) {
  const r = schema.safeParse(input);
  return r.success ? { ok: true, data: r.data } : { ok: false, error: arabic(r.error.issues[0]?.message) };
}

// إصدار ترخيص من الأدمن. المفتاح حروف/أرقام/شرطة بس، والتاريخ YYYY-MM-DD في المستقبل.
export const issueLicenseSchema = z
  .object({
    email,
    key: z.string({ error: 'اكتب مفتاح التفعيل' }).trim().toUpperCase().regex(/^[A-Z0-9-]{8,40}$/, 'المفتاح حروف إنجليزي وأرقام وشرطة (8 إلى 40)'),
    plan: z.literal('الاشتراك العادي', { error: 'اختار الاشتراك' }), // نفس اسم PLANS[0] في content.js
    maxDevices: z.coerce.number({ error: 'عدد الأجهزة غير صحيح' }).int().min(1, 'عدد الأجهزة غير صحيح').max(50, 'عدد الأجهزة غير صحيح'),
    expiresAt: z.string({ error: 'اختار تاريخ الانتهاء' }).regex(/^\d{4}-\d{2}-\d{2}$/, 'اختار تاريخ الانتهاء').refine((d) => new Date(d) > new Date(), 'تاريخ الانتهاء لازم يكون في المستقبل'),
  })
  .strict();
