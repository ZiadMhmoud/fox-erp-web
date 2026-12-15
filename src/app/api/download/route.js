import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getVerifiedUser } from '@/lib/jwt';
import { clientIp, rateLimit } from '@/lib/rate';
import { deviceInfo } from '@/lib/device';
import { downloadQuerySchema, parse } from '@/lib/schemas';
import { notify } from '@/lib/notify';
import { latestRelease } from '@/lib/releases';
import DownloadLog from '@/models/DownloadLog';

const VERSION = '1.0.8';
const WIN_VERSION = '1.0.11'; // ويندوز اتحدّث قبل لينكس
const FILES = {
  Windows: { name: `Fox-Setup-${WIN_VERSION}-x64.exe`, env: 'DOWNLOAD_URL_WINDOWS' },
  Linux: { name: `Fox-${VERSION}.AppImage`, env: 'DOWNLOAD_URL_LINUX' },
};
const DIR = path.join(process.cwd(), 'private-downloads'); // برّه public عشان ما يتحمّلش من غير تسجيل دخول

// فحص الملف (existsSync + stat) بيتكاش دقيقة في الذاكرة. shortcut: ملف جديد بيظهر خلال دقيقة.
const fileInfo = (globalThis.__dlFiles ??= new Map());
function localFile(name) {
  const hit = fileInfo.get(name);
  if (hit && hit.exp > Date.now()) return hit.info;
  const file = path.join(DIR, name);
  let info = null;
  try {
    info = { file, size: fs.statSync(file).size };
  } catch {}
  fileInfo.set(name, { info, exp: Date.now() + 60_000 });
  return info;
}

const json = (body, status) => NextResponse.json(body, { status });

// التنزيل الوحيد للمنتج: بيتطلب جلسة JWT صالحة + مستخدم مؤكّد في الـ DB. التسجيل في DownloadLog بيحصل هنا (وقت التسليم الفعلي)
// ومش في عرض الصفحة. ?check=1 بيتأكد إن الملف متاح من غير ما يسجّل أو يحمّل.
export async function GET(req) {
  const q = parse(downloadQuerySchema, Object.fromEntries(new URL(req.url).searchParams));
  if (!q.ok) return json({ ok: false, error: q.error }, 400);
  const { platform } = q.data;
  const check = q.data.check === '1';
  let spec = FILES[platform];

  let user;
  try {
    user = await getVerifiedUser();
  } catch {
    return json({ ok: false, error: 'الخدمة مش متاحة دلوقتي' }, 503);
  }
  if (!user) {
    if (check) return json({ ok: false, needLogin: true, error: 'سجّل دخولك الأول' }, 401);
    const next = `/download/success?platform=${platform}`;
    return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(next)}`, req.url));
  }

  const rl = rateLimit(`dl:${user.id}`, 20, 60 * 60 * 1000); // 20 تحميل/ساعة لكل حساب: يمنع سحب الملف بشكل آلي
  if (!rl.ok) return json({ ok: false, error: 'طلبات تحميل كتير، حاول بعد شوية', retryAfter: rl.retryAfter }, 429);

  // ويندوز: لو الأدمن رفع إصدار من لوحة الإدارة بيتسلّم هو (أحدث إصدار مفعّل). غير كده الملف الثابت.
  let version = platform === 'Windows' ? WIN_VERSION : VERSION;
  if (platform === 'Windows' && (await connectDB())) {
    const rel = await latestRelease('Windows');
    if (rel) {
      spec = { name: rel.fileName, env: spec.env };
      version = rel.version;
    }
  }

  // مصدر الملف: ملف محلي في private-downloads أو رابط (CDN/تخزين) من .env.local
  const local = localFile(spec.name);
  const remote = process.env[spec.env];
  if (!local && !remote) return json({ ok: false, error: 'ملف التحميل مش متاح لسه، جرّب بعد شوية' }, 503);
  if (check) return json({ ok: true });

  if (!(await connectDB())) return json({ ok: false, error: 'الخدمة مش متاحة دلوقتي' }, 503);
  await DownloadLog.create({
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    platform,
    version,
    fileName: spec.name,
    ...deviceInfo(req.headers),
    ip: clientIp(req),
    userAgent: (req.headers.get('user-agent') || '').slice(0, 300),
  });
  await notify('download', `${user.name} نزّل ${platform}`, `${user.email} · v${version}`, user.email);
  revalidateTag('admin-stats', { expire: 0 }); // الأدمن يشوف الرقم الجديد فورًا

  if (!local) return NextResponse.redirect(remote);
  return new Response(Readable.toWeb(fs.createReadStream(/*turbopackIgnore: true*/ local.file)), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(local.size),
      'Content-Disposition': `attachment; filename="${spec.name}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
