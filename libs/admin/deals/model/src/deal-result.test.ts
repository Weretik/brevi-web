import { describe, expect, it } from 'vitest';

import { dealResultLabel } from './deal-result';

describe('deal result', () => {
  it('names the KeepinCRM results in Ukrainian and keeps an unknown one as it is', () => {
    expect(dealResultLabel(null)).toBe('Відкрита');
    expect(dealResultLabel('successful')).toBe('Успішна');
    expect(dealResultLabel('failed')).toBe('Неуспішна');
    expect(dealResultLabel('archived')).toBe('В архіві');
    expect(dealResultLabel('Скасовано')).toBe('Скасовано');
  });
});
