// كان بيسحب الزر ناحية المؤشر عند الـ hover. اتشال بقرار صاحب المشروع (مفيش تأثيرات hover على الأزرار)،
// والمكوّن فضل كغلاف عشان الاستخدامات الحالية تفضل شغالة.
export default function Magnetic({ className, children }) {
  return <span className={`inline-block ${className ?? ''}`}>{children}</span>;
}
