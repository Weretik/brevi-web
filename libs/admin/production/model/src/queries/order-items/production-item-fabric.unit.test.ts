import { describe, expect, it } from 'vitest';

import { itemFabricSummary } from './production-item-fabric';

const part = (layer: string, planned: number, consumed: number) => ({
  layer,
  planned,
  consumed,
  overuse: Math.max(0, consumed - planned),
});

describe('itemFabricSummary', () => {
  it('compares the planned fabric only and shows other fabrics apart', () => {
    const card = { plan: [part('Upper', 25, 24.69)], outside: [], issued: 75.89, returned: 0 };
    expect(itemFabricSummary(card, null)).toEqual({
      layers: [{ layer: 'Upper', plan: 25, fact: 24.69, overuse: 0 }],
      unplanned: 51.2,
    });
  });

  it('keeps layers apart and never lets one colour hide the overrun of another', () => {
    const plan = [part('Upper', 10, 12), part('Upper', 5, 1), part('Lining', 8, 8)];
    const { layers, unplanned } = itemFabricSummary(
      { plan, outside: [], issued: 22, returned: 1 },
      null,
    );
    expect(layers).toEqual([
      { layer: 'Upper', plan: 15, fact: 13, overuse: 2 },
      { layer: 'Lining', plan: 8, fact: 8, overuse: 0 },
    ]);
    expect(unplanned).toBe(0);
  });

  it('shows lining and insulation without a plan apart from the main fabric', () => {
    const beyond = (layer: string, consumed: number) => ({
      layer,
      replaces: false,
      consumed,
      overuse: 0,
    });
    const dickson = {
      plan: [part('Upper', 12, 10.2), { ...part('Upper', 13, 14.49), overuse: 1.49 }],
      outside: [beyond('Lining', 17.2), beyond('Insulation', 34)],
      issued: 75.89,
      returned: 0,
    };
    expect(itemFabricSummary(dickson, null)).toEqual({
      layers: [{ layer: 'Upper', plan: 25, fact: 24.69, overuse: 1.49 }],
      unplanned: 51.2,
    });
    const leader = {
      plan: [part('Upper', 12, 12)],
      outside: [beyond('Lining', 10), beyond('Insulation', 10)],
      issued: 32,
      returned: 0,
    };
    expect(itemFabricSummary(leader, null)).toEqual({
      layers: [{ layer: 'Upper', plan: 12, fact: 12, overuse: 0 }],
      unplanned: 20,
    });
  });

  it('adds a replacement to the fact and the overrun of its layer', () => {
    const plan = [part('Upper', 17.5, 17.51)].map((x) => ({ ...x, overuse: 0.01 }));
    const outside = [
      { layer: 'Upper', replaces: true, consumed: 1, overuse: 1 },
      { layer: 'Lining', replaces: false, consumed: 12.9, overuse: 0 },
    ];
    expect(itemFabricSummary({ plan, outside, issued: 32.41, returned: 1 }, null)).toEqual({
      layers: [{ layer: 'Upper', plan: 17.5, fact: 18.51, overuse: 1.01 }],
      unplanned: 12.9,
    });
  });

  it('falls back to the stored plan and says nothing about an unknown fact', () => {
    expect(itemFabricSummary(undefined, 15).layers).toEqual([
      { layer: 'Upper', plan: 15, fact: null, overuse: 0 },
    ]);
    expect(itemFabricSummary({ plan: [], outside: [], issued: 4, returned: 1 }, null)).toEqual({
      layers: [{ layer: 'Upper', plan: null, fact: 0, overuse: 0 }],
      unplanned: 3,
    });
  });
});
