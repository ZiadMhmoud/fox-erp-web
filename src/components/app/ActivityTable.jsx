const DEVICE = { desktop: 'كمبيوتر', mobile: 'هاتف', tablet: 'تابلت' };
const fmt = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'short', hour12: false });

// جدول نشاط (تنزيلات أو دخول): مين، على أنهي جهاز، ومتى (بتوقيت القاهرة). rows = [{ email, name, device, os, at, platform? }]
export default function ActivityTable({ title, rows, withPlatform = false, empty }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="border-b border-line px-5 py-4 text-[16px] font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="p-6 text-[14px] text-muted">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-start text-[14px]">
            <thead className="text-[12px] text-faint">
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-3 text-start font-medium">المستخدم</th>
                {withPlatform && <th scope="col" className="px-5 py-3 text-start font-medium">المنصة</th>}
                <th scope="col" className="px-5 py-3 text-start font-medium">الجهاز</th>
                <th scope="col" className="px-5 py-3 text-start font-medium">الوقت</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium">{r.name || '-'}</div>
                    <div className="text-[12px] text-faint" dir="ltr">{r.email}</div>
                  </td>
                  {withPlatform && <td className="px-5 py-3"><span className="chip">{r.platform}</span></td>}
                  <td className="px-5 py-3">
                    {DEVICE[r.device] || '-'}
                    {r.os && <span className="ms-2 text-[12px] text-faint" dir="ltr">{r.os}</span>}
                  </td>
                  <td className="px-5 py-3 text-muted" dir="ltr">{fmt(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
