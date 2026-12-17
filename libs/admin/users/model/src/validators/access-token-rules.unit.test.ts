import { describe, expect, it } from 'vitest';

import { validateAccessTokenName } from './access-token-rules';

describe('access token name', () => {
  it('needs 1 to 60 characters', () => {
    expect(validateAccessTokenName('  ')).toBeDefined();
    expect(validateAccessTokenName('я'.repeat(61))).toBeDefined();
    expect(validateAccessTokenName(' Ноутбук ')).toBeUndefined();
  });
});
