export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} dir="ltr">
      <img src="/fox-logo.png" alt="" width="29" height="40" className="h-10 w-auto" />
      <span className="font-mono text-[17px] font-medium tracking-[0.18em] text-fg">FOX</span>
    </span>
  );
}
