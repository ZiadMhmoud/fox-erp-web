'use client';

import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';

// أزرار تنقّل (رجوع / تقدّم / تحديث / الرئيسية) لصفحات الحساب والإدارة: مفيدة لما الموقع يتفتح كتطبيق مثبّت من غير شريط المتصفح.
// الموقع RTL: "رجوع" سهمه بيشاور يمين، و"تقدّم" يشاور شمال.
export default function NavButtons({ home = '/', inline = false }) {
  const router = useRouter();
  const items = [
    { label: 'رجوع', icon: 'arrow', flip: true, run: () => router.back() },
    { label: 'تقدّم', icon: 'arrow', run: () => router.forward() },
    { label: 'تحديث الصفحة', icon: 'refresh', run: () => window.location.reload() },
    { label: 'الرئيسية', icon: 'home', run: () => router.push(home) },
  ];
  return (
    <div role="toolbar" aria-label="التنقّل" className={inline ? 'flex items-center gap-0.5' : 'mx-3 mb-3 flex items-center justify-between rounded-2xl border border-line bg-surface p-1 lg:mx-4'}>
      {items.map((b) => (
        <button
          key={b.label}
          type="button"
          title={b.label}
          aria-label={b.label}
          onClick={b.run}
          className="grid h-9 w-9 place-items-center rounded-xl text-muted transition-colors hover:bg-fg/5 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Icon name={b.icon} size={18} className={b.flip ? '-scale-x-100' : ''} />
        </button>
      ))}
    </div>
  );
}
