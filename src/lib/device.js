// نوع الجهاز ونظام التشغيل من ترويسات الطلب (Client Hints ثم User-Agent). shortcut: iPad الحديث بيعرّف نفسه كـ Mac فبيتحسب كمبيوتر.
export function deviceInfo(headers) {
  const ua = headers.get('user-agent') || '';
  const chMobile = headers.get('sec-ch-ua-mobile') === '?1';
  const tablet = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const device = tablet ? 'tablet' : chMobile || /Mobi|Android|iPhone|iPod/i.test(ua) ? 'mobile' : 'desktop';
  const os = /Windows/i.test(ua) ? 'Windows' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Mac OS X|Macintosh/i.test(ua) ? 'macOS' : /Linux|X11/i.test(ua) ? 'Linux' : '';
  return { device, os };
}
