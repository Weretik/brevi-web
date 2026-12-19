import { describe, expect, it } from 'vitest';

import { formatCardDate, formatCardMoment } from './card-time';

describe('card time', () => {
  it('shows dates and moments in Kyiv time', () => {
    expect(formatCardDate('2021-05-05T22:30:00Z')).toBe('06.05.2021');
    expect(formatCardMoment('2026-12-13T12:30:00Z')).toBe('13.12.2026, 14:30');
  });
});
