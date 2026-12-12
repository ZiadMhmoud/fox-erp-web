'use client';

import Icon from './Icon';

// زر تبديل داكن/فاتح. الحالة في data-theme على <html> (بتتحط قبل أول paint من سكربت الـ layout) + localStorage.
// الأيقونة بتتبدّل بالـ CSS (theme-sun / theme-moon) فمفيش state ولا hydration mismatch.
export default function ThemeToggle({ className = '' }) {
  const toggle = () => {
    const html = document.documentElement;
    const next = html.dataset.theme === 'light' ? 'dark' : 'light';
    html.classList.add('theme-anim');
    html.dataset.theme = next;
    try {
      localStorage.setItem('fox-theme', next);
    } catch {}
    setTimeout(() => html.classList.remove('theme-anim'), 500);
  };

  return (
    <button type="button" onClick={toggle} aria-label="تبديل المظهر: داكن / فاتح" className={`grid h-10 w-10 place-items-center rounded-full border border-line-2 text-fg transition-colors hover:border-accent hover:text-accent ${className}`}>
      <Icon name="sun" size={18} className="theme-sun" />
      <Icon name="moon" size={18} className="theme-moon" />
    </button>
  );
}
