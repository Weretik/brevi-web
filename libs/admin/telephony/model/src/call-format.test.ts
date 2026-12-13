import { describe, expect, it } from 'vitest';

import {
  callResultLabel,
  callTypeLabel,
  formatCallMoment,
  formatCallSeconds,
  toCallDirection,
  toCallOutcome,
} from './call-format';

describe('call format', () => {
  it('shows the Kyiv day and time', () => {
    expect(formatCallMoment('2026-12-13T12:30:00Z')).toBe('13.12.2026, 14:30');
  });

  it('shows lengths as minutes and seconds', () => {
    expect(formatCallSeconds(125)).toBe('2:05');
    expect(formatCallSeconds(0)).toBe('0:00');
    expect(formatCallSeconds(-1)).toBe('0:00');
  });

  it('names a missed call before its direction', () => {
    expect(callTypeLabel({ direction: 'incoming', missed: true })).toBe('Пропущений');
    expect(callTypeLabel({ direction: 'outgoing', missed: false })).toBe('Вихідний');
  });

  it('adds the talk length to an answered call only', () => {
    expect(callResultLabel({ outcome: 'answered', talkSeconds: 65 })).toBe('Розмова 1:05');
    expect(callResultLabel({ outcome: 'busy', talkSeconds: 0 })).toBe('Зайнято');
  });

  it('reads unknown contract values safely', () => {
    expect(toCallOutcome('weird')).toBe('other');
    expect(toCallOutcome('noAnswer')).toBe('noAnswer');
    expect(toCallDirection('outgoing')).toBe('outgoing');
    expect(toCallDirection('x')).toBe('incoming');
  });
});
