import 'server-only';
import Release from '@/models/Release';

// أحدث إصدار مفعّل للمنصة (مقارنة رقمية للنسخة، مش ترتيب نصي: 2.10.0 > 2.9.0).
export const cmpVersion = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

export async function latestRelease(platform = 'Windows') {
  const rows = await Release.find({ platform, active: true }).lean();
  return rows.sort((p, q) => cmpVersion(q.version, p.version))[0] ?? null;
}
