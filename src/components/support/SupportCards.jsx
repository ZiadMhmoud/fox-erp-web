'use client';

import Link from 'next/link';
import TiltCard from '@/components/motion/TiltCard';
import Icon from '@/components/ui/Icon';

/**
 * مكون SupportCards:
 * 1) شارة "متاح دلوقتي" بنقطة بتنبض (الدعم 24 ساعة).
 * 4) كروت وسائل التواصل: أيقونة الكارت بتتحرك على hover، والـ CTA معاه سهم بيتحرك للأمام.
 */
export default function SupportCards({ items }) {
  const isLiveOpen = true; // بنرد 24 ساعة

  return (
    <div className="space-y-4">
      {items.map((s) => {
        const isChat = s.icon === 'chat';

        return (
          <TiltCard
            key={s.title}
            max={3}
            className="card group relative flex items-start gap-5 p-6 transition-colors hover:border-accent/40"
          >
            {/* أيقونة الكارت بتتحرك عند الـ hover */}
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent-2 transition-transform duration-300 [@media(pointer:fine)]:group-hover:scale-110 [@media(pointer:fine)]:group-hover:-rotate-6">
              <Icon name={s.icon} size={24} />
            </span>

            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[18px] font-semibold">{s.title}</h2>

                {/* شارة متاح دلوقتي / بنرد بكرة لكارت الدردشة */}
                {isChat && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      isLiveOpen
                        ? 'border border-ok/30 bg-ok/10 text-ok'
                        : 'border border-line-2 bg-surface-2 text-muted'
                    }`}
                  >
                    <span className="relative flex h-2 w-2">
                      {isLiveOpen && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-75 motion-reduce:hidden" />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          isLiveOpen ? 'bg-ok' : 'bg-faint'
                        }`}
                      />
                    </span>
                    <span>{isLiveOpen ? 'متاح دلوقتي' : 'بنرد بكرة'}</span>
                  </span>
                )}
              </div>

              <p className="mt-1 text-[14px] text-muted">{s.text}</p>

              {/* الـ CTA مع سهم يتحرك عند الـ hover */}
              <div className="mt-3">
                {s.href ? (
                  <Link
                    href={s.href}
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent-2 transition-colors group-hover:text-accent"
                  >
                    <span>{s.cta}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:-translate-x-1.5 rtl:group-hover:-translate-x-1.5 ltr:group-hover:translate-x-1.5"
                    >
                      <Icon name="arrow" size={14} />
                    </span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent-2 transition-colors group-hover:text-accent">
                    <span>{s.cta}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:-translate-x-1.5 rtl:group-hover:-translate-x-1.5 ltr:group-hover:translate-x-1.5"
                    >
                      <Icon name="arrow" size={14} />
                    </span>
                  </span>
                )}
              </div>
            </div>
          </TiltCard>
        );
      })}
    </div>
  );
}
