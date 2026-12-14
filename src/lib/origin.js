// حماية CSRF للـ API: أي POST من متصفح لازم يكون Origin بتاعه هو نفس الموقع. (الطلبات من غير Origin مش من متصفح، فمفيش كوكي يتسرق بيها.)
export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
