// توقيت القاهرة، ساعة 12 بالعربي: التاريخ والوقت منفصلين
const TZ = 'Africa/Cairo';
export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }) : '-');
export const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-US', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: true }) : '');
export const fmtSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.ceil(b / 1024)} KB`);
