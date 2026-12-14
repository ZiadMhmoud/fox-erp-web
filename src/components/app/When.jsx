import { fmtDate, fmtTime } from '@/lib/fmt';

// تاريخ فوق ووقت تحت (بتوقيت القاهرة)
export default function When({ iso }) {
  if (!iso) return <span className="text-faint">-</span>;
  return (
    <span dir="ltr" className="block text-start">
      <span className="block">{fmtDate(iso)}</span>
      <span className="block text-[12px] text-faint">{fmtTime(iso)}</span>
    </span>
  );
}
