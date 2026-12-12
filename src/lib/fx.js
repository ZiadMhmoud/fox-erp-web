// تأثيرات صغيرة قابلة لإعادة الاستخدام (Client فقط). كلها بتحترم reduced-motion.
import { gsap } from './gsap';
import { MQ } from './motion';

// shake خفيف لرسالة الخطأ أو الفورم
export function shake(el) {
  if (!el || window.matchMedia(MQ.reduce).matches) return;
  gsap.fromTo(el, { x: 0 }, { keyframes: { x: [-9, 8, -6, 5, -2, 0] }, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
}
