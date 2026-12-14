// أعمدة آخر 14 يوم بـ CSS بس (من غير مكتبة ولا حركة). rows = [{ d: 'YYYY-MM-DD', n }]
export default function MiniBars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  const sum = rows.reduce((a, r) => a + r.n, 0);
  return (
    <section className="card p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        <span className="text-[13px] text-muted">{sum} في 14 يوم</span>
      </div>
      <div className="mt-4 flex h-24 items-end gap-1.5" dir="ltr" role="img" aria-label={`${title}: ${sum} في آخر 14 يوم`}>
        {rows.map((r) => (
          <div key={r.d} title={`${r.d}: ${r.n}`} className="flex-1 rounded-t bg-accent/70" style={{ height: `${Math.max(r.n ? 8 : 2, (r.n / max) * 100)}%`, opacity: r.n ? 1 : 0.25 }} />
        ))}
      </div>
    </section>
  );
}
