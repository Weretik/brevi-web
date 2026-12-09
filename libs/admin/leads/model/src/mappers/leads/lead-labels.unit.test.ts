import { describe, expect, it } from 'vitest';

import { leadOutcomeTones, leadSourceLabels } from './lead-labels';

describe('lead labels', () => {
  it('colors a call result by what it means', () => {
    expect(leadOutcomeTones.Offer).toBe('success');
    expect(leadOutcomeTones.Talking).toBe('success');
    expect(leadOutcomeTones.Client).toBe('success');
    expect(leadOutcomeTones.Callback).toBe('warning');
    expect(leadOutcomeTones.Closed).toBe('error');
    expect(leadOutcomeTones.Retry).toBe('default');
  });

  it('names every source', () => {
    expect(leadSourceLabels).toEqual({
      Sheet: 'Таблиця',
      KeepinCrm: 'KeepinCRM',
      Manual: 'Вручну',
    });
  });
});
