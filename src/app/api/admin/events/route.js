import { connectDB } from '@/lib/db';
import { getVerifiedUser } from '@/lib/jwt';
import Notification from '@/models/Notification';

// بث لحظي للأدمن (SSE): كل 3 ثواني بنشوف إشعارات جديدة من الـ DB ونبعتها. شغال مع أي عدد instances.
// shortcut: SSE بدل WebSocket (الاتجاه واحد فقط، وNext مابيستضيفش WS)، وعلى منصة serverless الاتصال بيتقطع ويتعاد تلقائيًا.
export async function GET(req) {
  let u = null;
  try {
    u = await getVerifiedUser();
  } catch {}
  if (!u || u.role !== 'admin') return new Response('forbidden', { status: 403 });
  if (!(await connectDB())) return new Response('db', { status: 503 });

  const enc = new TextEncoder();
  let since = new Date();
  let timer;
  const stream = new ReadableStream({
    start(ctrl) {
      const send = (s) => ctrl.enqueue(enc.encode(s));
      const stop = () => { clearInterval(timer); try { ctrl.close(); } catch {} };
      send('retry: 5000\n\n');
      timer = setInterval(async () => {
        try {
          const rows = await Notification.find({ createdAt: { $gt: since } }).sort({ createdAt: 1 }).limit(20).lean();
          if (rows.length) {
            since = rows[rows.length - 1].createdAt;
            for (const r of rows) send(`data: ${JSON.stringify({ type: r.type, title: r.title, body: r.body })}\n\n`);
          } else send(': ping\n\n');
        } catch { stop(); }
      }, 3000);
      req.signal.addEventListener('abort', stop);
    },
    cancel() { clearInterval(timer); },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive' },
  });
}
