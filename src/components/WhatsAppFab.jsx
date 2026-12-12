import { CONTACT } from '@/lib/content';

// أيقونة واتساب عائمة في الزاوية، مربوطة برقم الدعم. من غير NEXT_PUBLIC_WHATSAPP مش بتظهر.
export default function WhatsAppFab() {
  if (!CONTACT.whatsapp) return null;
  const text = encodeURIComponent('أهلًا، عندي استفسار عن Fox ERP');
  return (
    <a
      href={`https://wa.me/${CONTACT.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="كلّمنا على واتساب"
      className="fixed bottom-5 left-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12a8 8 0 01-11.7 7L4 20.5l1.5-4.7A8 8 0 1121 12z" />
        <g transform="translate(7 7) scale(0.42)">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" fill="currentColor" stroke="none" />
        </g>
      </svg>
    </a>
  );
}
