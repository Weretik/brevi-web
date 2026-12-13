import { describe, expect, it } from 'vitest';

import { customSewingDraft } from './quote-custom-sewing-draft';
import {
  addCustomFabric,
  addCustomVariant,
  replaceCustomFabric,
  setCustomFabricMeters,
} from './quote-custom-sewing-edits';

/** One variant of two fabrics with metres: «МВО» 2 м + «Сантана» 0,5 м. */
const combined = () => {
  let draft = customSewingDraft();
  const key = draft.variants[0].key;
  draft = addCustomFabric(draft, key, { id: 5, name: 'МВО' });
  draft = addCustomFabric(draft, key, { id: 6, name: 'Сантана' });
  const [first, second] = draft.variants[0].fabrics;
  draft = setCustomFabricMeters(draft, key, first.key, '2');
  return setCustomFabricMeters(draft, key, second.key, '0,5');
};

describe('«Виріб з нуля» fabric variants', () => {
  it('starts a new variant as a copy of the last one, so only the fabric is changed', () => {
    const draft = addCustomVariant(combined());

    const [first, copy] = draft.variants;
    expect(copy.fabrics.map((x) => [x.fabricId, x.name, x.meters])).toEqual([
      [5, 'МВО', '2'],
      [6, 'Сантана', '0,5'],
    ]);
    expect(copy.key).not.toBe(first.key);
    expect(copy.isRecommended).toBe(false);
    expect(copy.fabrics.map((x) => x.key)).not.toEqual(first.fabrics.map((x) => x.key));
  });

  it('starts empty when there is nothing to copy', () => {
    const draft = addCustomVariant({ ...customSewingDraft(), variants: [] });

    expect(draft.variants).toHaveLength(1);
    expect(draft.variants[0].fabrics).toEqual([]);
  });

  it('swaps a fabric of one variant and keeps its metres and the other fabrics', () => {
    const draft = addCustomVariant(combined());
    const copy = draft.variants[1];

    const swapped = replaceCustomFabric(draft, copy.key, copy.fabrics[0].key, {
      id: 9,
      name: 'Грета',
    });

    expect(swapped.variants[1].fabrics.map((x) => [x.fabricId, x.name, x.meters])).toEqual([
      [9, 'Грета', '2'],
      [6, 'Сантана', '0,5'],
    ]);
    expect(swapped.variants[0]).toBe(draft.variants[0]);
  });

  it('does not swap to a fabric the variant already has', () => {
    const draft = combined();
    const variant = draft.variants[0];

    const same = replaceCustomFabric(draft, variant.key, variant.fabrics[0].key, {
      id: 6,
      name: 'Сантана',
    });

    expect(same.variants[0].fabrics.map((x) => x.fabricId)).toEqual([5, 6]);
  });
});
