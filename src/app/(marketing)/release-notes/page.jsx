import { cacheLife } from 'next/cache';
import ReleaseHero from '@/components/release-notes/ReleaseHero';
import ReleaseTimeline from '@/components/release-notes/ReleaseTimeline';
import { getReleases } from '@/lib/data';

export const metadata = {
  title: 'سجل التحديثات والإصدارات | Fox ERP',
  description: 'تعرف على الميزات الجديدة والتحسينات وسجل الإصدارات والتحديثات المستقرة في نظام Fox ERP دورياً.',
  alternates: { canonical: '/release-notes' },
};

export default async function ReleaseNotesPage() {
  'use cache';
  cacheLife('weeks');
  const releases = await getReleases();
  const latest = releases[0];

  return (
    <>
      {/* 1) هيرو مخصص برقم الإصدار الأحدث ورول للأرقام وشارة نابضة */}
      <ReleaseHero latest={latest} />

      <section className="container-x pb-28 pt-8">
        <ReleaseTimeline releases={releases} />
      </section>
    </>
  );
}
