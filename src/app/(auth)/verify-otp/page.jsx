import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import AuthCard from '@/components/auth/AuthCard';
import OtpForm from '@/components/auth/OtpForm';
import { getPending } from '@/lib/jwt';
import { connectDB } from '@/lib/db';
import { mailConfigured } from '@/lib/mail';
import { resendWait } from '@/lib/otp';

export const metadata = { title: 'تأكيد البريد' };

const mask = (e) => {
  const [u, d] = e.split('@');
  return `${u.slice(0, 2)}${'*'.repeat(Math.max(1, u.length - 2))}@${d}`;
};

async function DynamicOtpForm() {
  // الإيميل بييجي من كوكي fox_pending الموقّعة. من غيرها مفيش حاجة نأكّدها.
  const pending = await getPending();
  if (!pending) redirect('/sign-up');

  const wait = (await connectDB()) ? await resendWait(pending.email) : 0;
  return <OtpForm maskedEmail={mask(pending.email)} initialWait={wait} devHint={!mailConfigured() && process.env.NODE_ENV !== 'production'} />;
}

export default function VerifyOtpPage() {
  return (
    <AuthCard title="أدخل كود التحقق" subtitle="بعتنالك كود من 6 أرقام على بريدك الإلكتروني. اكتبه هنا لتأكيد حسابك.">
      <Suspense fallback={<div className="h-28 animate-pulse rounded-lg bg-surface-2" />}>
        <DynamicOtpForm />
      </Suspense>
    </AuthCard>
  );
}
