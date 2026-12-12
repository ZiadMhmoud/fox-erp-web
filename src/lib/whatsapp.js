import 'server-only';

// إرسال تلقائي لرسائل الدعم على واتساب عبر WhatsApp Cloud API (Meta). من غير الـ env الثلاثة بيرجّع skipped.
// WHATSAPP_TOKEN / WHATSAPP_PHONE_ID (رقم المُرسِل من Meta) / WHATSAPP_TO (رقمك الدولي بدون +).
// WHATSAPP_TEMPLATE (اختياري): اسم قالب معتمد بـ3 متغيرات (الاسم، الإيميل، الرسالة). من غيره بيتبعت نص عادي،
// وده بيوصل بس لو انت كلّمت رقم المُرسِل خلال آخر 24 ساعة (قاعدة Meta).
export async function sendWhatsApp({ name, email, msg }) {
  const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_ID: id, WHATSAPP_TO: to, WHATSAPP_TEMPLATE: tpl } = process.env;
  if (!token || !id || !to) return { sent: false, skipped: true };

  const clean = (s) => String(s).replace(/\s+/g, ' ').trim(); // قوالب واتساب ما بتقبلش سطور جديدة في المتغيرات
  const body = tpl
    ? {
        type: 'template',
        template: {
          name: tpl,
          language: { code: 'ar' },
          components: [{ type: 'body', parameters: [name || '-', email, msg].map((t) => ({ type: 'text', text: clean(t) })) }],
        },
      }
    : { type: 'text', text: { body: `رسالة دعم جديدة من Fox\nالاسم: ${name || '-'}\nالإيميل: ${email}\n\n${msg}` } };

  const res = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || 'v23.0'}/${id}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: to.replace(/\D/g, ''), ...body }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`WHATSAPP_${res.status}`);
  return { sent: true };
}
