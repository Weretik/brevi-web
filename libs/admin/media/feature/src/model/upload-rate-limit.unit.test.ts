import { describe, expect, it } from 'vitest';

import { isRateLimited, rateLimitWaitMs } from './upload-rate-limit';

const limited = (retryAfterSeconds?: number) => ({
  code: 'TooManyRequests',
  status: 429,
  message: 'Забагато запитів поспіль.',
  fieldErrors: {},
  ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
});

describe('upload rate limit', () => {
  it('knows a 429 from other errors', () => {
    expect(isRateLimited(limited())).toBe(true);
    expect(isRateLimited({ ...limited(), status: 400, code: 'Validation' })).toBe(false);
    expect(isRateLimited(new Error('boom'))).toBe(false);
  });

  it('waits what the server asks plus a second', () => {
    expect(rateLimitWaitMs(limited(17), 0)).toBe(18_000);
    expect(rateLimitWaitMs(limited(0), 3)).toBe(1_000);
  });

  it('backs off 15, 30, 60 seconds without Retry-After and never waits longer than the window', () => {
    expect([0, 1, 2, 3].map((attempt) => rateLimitWaitMs(limited(), attempt))).toEqual([
      15_000, 30_000, 60_000, 60_000,
    ]);
    expect(rateLimitWaitMs(limited(600), 0)).toBe(61_000);
  });
});
