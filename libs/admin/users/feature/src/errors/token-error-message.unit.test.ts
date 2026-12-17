import { describe, expect, it } from 'vitest';

import { getTokenErrorMessage } from './token-error-message';

const apiError = (status: number, code: string) => ({ status, code, message: '' });

describe('token error message', () => {
  it('explains no CLI access, the limit and too many tries', () => {
    expect(getTokenErrorMessage(apiError(403, 'Forbidden'))).toContain('директор');
    expect(getTokenErrorMessage(apiError(409, 'Conflict'))).toContain('5 активних');
    expect(getTokenErrorMessage(apiError(429, 'RateLimited'))).toContain('Зачекайте');
  });
});
