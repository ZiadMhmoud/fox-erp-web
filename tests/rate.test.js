import { describe, expect, it } from 'vitest';
import { rateLimit } from '@/lib/rate';

describe('rateLimit', () => {
  it('بيسمح لحد الحد وبعدين يرفض مع retryAfter', () => {
    const k = `t:${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(rateLimit(k, 3, 60_000).ok).toBe(true);
    const r = rateLimit(k, 3, 60_000);
    expect(r.ok).toBe(false);
    expect(r.retryAfter).toBeGreaterThan(0);
  });
  it('مفاتيح مختلفة مستقلة', () => {
    expect(rateLimit(`a:${Math.random()}`, 1, 1000).ok).toBe(true);
    expect(rateLimit(`b:${Math.random()}`, 1, 1000).ok).toBe(true);
  });
});
