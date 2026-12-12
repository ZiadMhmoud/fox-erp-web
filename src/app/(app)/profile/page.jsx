import { Suspense } from 'react';
import ProfileSkeleton from '@/components/app/ProfileSkeleton';
import ProfileClientView from '@/components/app/ProfileClientView';
import { getUserProfileData } from '@/lib/data';
import { requireUser } from '@/lib/jwt';

export const metadata = { title: 'الملف الشخصي', robots: { index: false } };

async function DynamicProfile() {
  // لازم حساب مؤكّد (الجلسة JWT + الـ DB). من غيره بيتحوّل لصفحة الدخول.
  const me = await requireUser('/profile');
  const { user, licenses, recentReleases } = await getUserProfileData(me);

  return (
    <ProfileClientView
      user={user}
      licenses={licenses}
      recentReleases={recentReleases}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <DynamicProfile />
    </Suspense>
  );
}
