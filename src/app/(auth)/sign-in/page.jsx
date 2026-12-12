import { Suspense } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/auth/AuthCard';
import AuthForm from '@/components/auth/AuthForm';
import { safeNext } from '@/lib/jwt';

export const metadata = { title: 'تسجيل الدخول' };

const FIELDS = [
  { name: 'email', label: 'البريد الإلكتروني', type: 'email', placeholder: 'you@company.com', autoComplete: 'email', rule: 'email' },
  { name: 'password', label: 'كلمة المرور', type: 'password', placeholder: '••••••••', autoComplete: 'current-password', rule: 'min6' },
];

async function DynamicSignInForm({ searchParams }) {
  // قراءة searchParams عند الطلب - ديناميكية لكل طلب ولا تخزن في كاش مشترك
  const params = await searchParams;
  const next = safeNext(params?.next);
  return (
    <>
      {next.startsWith('/download') && (
        <p role="note" className="mb-4 rounded-lg border border-line-2 px-4 py-3 text-[13.5px] leading-7 text-muted">
          التحميل متاح للحسابات المسجّلة بس. سجّل دخولك (أو <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="font-semibold text-accent-2 hover:underline">أنشئ حسابًا</Link>) وهنكمّل التحميل.
        </p>
      )}
      <AuthForm fields={FIELDS} submit="تسجيل الدخول" next={next} action="sign-in" />
    </>
  );
}

export default function SignInPage({ searchParams }) {
  return (
    <AuthCard
      title="أهلاً بعودتك"
      subtitle="سجّل دخولك لإدارة تراخيصك وتحميل آخر إصدار."
      footer={<>مفيش حساب؟ <Link href="/sign-up" className="font-semibold text-accent-2 hover:underline">أنشئ حسابًا</Link></>}
    >
      <Suspense fallback={<div className="h-44 animate-pulse rounded-lg bg-surface-2" />}>
        <DynamicSignInForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
