import { Suspense } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/auth/AuthCard';
import AuthForm from '@/components/auth/AuthForm';
import { REFERRALS } from '@/lib/referral';
import { safeNext } from '@/lib/jwt';

export const metadata = { title: 'إنشاء حساب' };

const FIELDS = [
  { name: 'name', label: 'الاسم', type: 'text', placeholder: 'اسمك الكامل', autoComplete: 'name', rule: 'name' },
  { name: 'email', label: 'البريد الإلكتروني', type: 'email', placeholder: 'you@company.com', autoComplete: 'email', rule: 'email' },
  { name: 'password', label: 'كلمة المرور', type: 'password', placeholder: '8 حروف على الأقل', autoComplete: 'new-password', rule: 'min8' },
  { name: 'referral', label: 'من أين عرفت Fox؟', type: 'choice', options: REFERRALS, rule: 'ref' },
];

async function DynamicSignUpForm({ searchParams }) {
  const params = await searchParams;
  return <AuthForm fields={FIELDS} submit="إنشاء الحساب" next={safeNext(params?.next)} action="sign-up" />;
}

export default function SignUpPage({ searchParams }) {
  return (
    <AuthCard
      title="ابدأ تجربتك المجانية"
      subtitle="30 يوم بكل المميزات، من غير بطاقة ائتمان."
      footer={<>عندك حساب؟ <Link href="/sign-in" className="font-semibold text-accent-2 hover:underline">سجّل دخولك</Link></>}
    >
      <Suspense fallback={<div className="h-56 animate-pulse rounded-lg bg-surface-2" />}>
        <DynamicSignUpForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
