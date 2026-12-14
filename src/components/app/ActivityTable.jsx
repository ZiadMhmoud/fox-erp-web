'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import When from './When';

const DEVICE = { desktop: 'كمبيوتر', mobile: 'هاتف', tablet: 'تابلت' };
const PLATFORMS = ['Windows', 'Linux'];

export const PlatformChip = ({ p }) => (
  <span className="chip inline-flex items-center gap-1.5"><Icon name={p === 'Linux' ? 'linux' : 'windows'} size={13} />{p}</span>
);

// جدول نشاط (تنزيلات أو دخول): مين، المنصة والإصدار، الجهاز، ومتى (تاريخ + ساعة بتوقيت القاهرة). filterable = تبويبات Windows/Linux.
export default function ActivityTable({ title, rows, withPlatform = false, filterable = false, limit, empty }) {
  const [p, setP] = useState('all');
  const list = (p === 'all' ? rows : rows.filter((r) => r.platform === p)).slice(0, limit);
  const count = (x) => rows.filter((r) => r.platform === x).length;

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-[16px] font-semibold">{title}</h2>
        {filterable && (
          <div role="tablist" className="flex gap-1.5 text-[13px]">
            {['all', ...PLATFORMS].map((x) => (
              <button key={x} role="tab" aria-selected={p === x} onClick={() => setP(x)} className={`rounded-full px-3.5 py-1.5 font-medium ${p === x ? 'bg-accent/15 text-accent-2' : 'text-muted hover:bg-fg/5'}`}>
                {x === 'all' ? `الكل (${rows.length})` : `${x} (${count(x)})`}
              </button>
            ))}
          </div>
        )}
      </div>
      {list.length === 0 ? (
        <p className="p-6 text-[14px] text-muted">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-start text-[14px]">
            <thead className="text-[12px] text-faint">
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-3 text-start font-medium">المستخدم</th>
                {withPlatform && <th scope="col" className="px-5 py-3 text-start font-medium">المنصة</th>}
                <th scope="col" className="px-5 py-3 text-start font-medium">الجهاز</th>
                <th scope="col" className="px-5 py-3 text-start font-medium">الوقت</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium">{r.name || '-'}</div>
                    <div className="text-[12px] text-faint" dir="ltr">{r.email}</div>
                  </td>
                  {withPlatform && (
                    <td className="px-5 py-3">
                      <PlatformChip p={r.platform} />
                      {r.version && <span className="ms-2 text-[12px] text-faint" dir="ltr">v{r.version}</span>}
                    </td>
                  )}
                  <td className="px-5 py-3">
                    {DEVICE[r.device] || '-'}
                    {r.os && <span className="ms-2 text-[12px] text-faint" dir="ltr">{r.os}</span>}
                    {r.ip && <div className="text-[12px] text-faint" dir="ltr">{r.ip}</div>}
                  </td>
                  <td className="px-5 py-3 text-muted"><When iso={r.at} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
