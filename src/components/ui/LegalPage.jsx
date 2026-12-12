import PageHero from '@/components/ui/PageHero';

// صفحة قانونية: عنوان + أقسام نصية. sections = [{ h, p: [فقرات] }]
export default function LegalPage({ eyebrow, title, updated, sections }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} text={`آخر تحديث: ${updated}`} />
      <section className="container-x pb-28 pt-4">
        <div className="mx-auto max-w-3xl space-y-10">
          {sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-[22px] font-bold">{s.h}</h2>
              {s.p.map((t) => (
                <p key={t} className="mt-3 text-[16px] leading-8 text-muted">{t}</p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
