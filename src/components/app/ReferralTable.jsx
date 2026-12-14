// جدول "عرفت Fox منين": العدد والنسبة وشريط، وكام واحد من كل مصدر نزّل التطبيق. rows = [{ label, n }]، users لحساب التنزيل.
export default function ReferralTable({ rows, users }) {
  const total = rows.reduce((a, r) => a + r.n, 0);
  const max = Math.max(1, ...rows.map((r) => r.n));
  const downloaded = (label) => users.filter((u) => u.referral === label && (u.dl.Windows || u.dl.Linux)).length;

  return (
    <section className="card overflow-hidden">
      <h2 className="border-b border-line px-5 py-4 text-[16px] font-semibold">عرفت Fox منين؟</h2>
      {rows.length === 0 ? (
        <p className="p-6 text-[14px] text-muted">لسه مفيش مسجّلين.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-start text-[14px]">
            <thead className="text-[12px] text-faint">
              <tr className="border-b border-line">
                {['المصدر', 'المسجّلين', 'النسبة', 'نزّلوا التطبيق'].map((h) => <th key={h} scope="col" className="px-5 py-3 text-start font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-medium">{r.label}</td>
                  <td className="px-5 py-3 font-mono" dir="ltr">{r.n}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3" dir="ltr">
                      <span className="h-2 w-28 overflow-hidden rounded-full bg-fg/10"><span className="block h-full bg-accent" style={{ width: `${(r.n / max) * 100}%` }} /></span>
                      <span className="w-10 text-[13px] text-muted">{Math.round((r.n / total) * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-muted" dir="ltr">{downloaded(r.label)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
