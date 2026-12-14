import { describe, expect, it } from 'vitest';
import { SECTORS } from '@/lib/sectors';
import { RELEASES } from '@/lib/content';
import { cmpVersion } from '@/lib/releases';

describe('محتوى الموقع', () => {
  it('القطاعات: ids فريدة وكل قطاع كامل', () => {
    const ids = SECTORS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SECTORS) for (const k of ['id', 'short', 'title', 'pain', 'text', 'out', 'icon']) expect(s[k], `${s.id}.${k}`).toBeTruthy();
    for (const s of SECTORS) expect(s.steps.length).toBeGreaterThanOrEqual(3);
    expect(ids).not.toContain('maintenance'); // القطاع اتحذف من المنتج
  });
  it('الإصدارات: مرتبة من الأحدث وبصيغة x.y.z', () => {
    for (const r of RELEASES) expect(r.v).toMatch(/^\d+\.\d+\.\d+$/);
    for (let i = 1; i < RELEASES.length; i++) expect(cmpVersion(RELEASES[i - 1].v, RELEASES[i].v)).toBeGreaterThan(0);
  });
  it('cmpVersion بيقارن رقميًا مش نصيًا', () => {
    expect(cmpVersion('1.0.10', '1.0.9')).toBeGreaterThan(0);
    expect(cmpVersion('1.0.8', '1.0.8')).toBe(0);
  });
});
