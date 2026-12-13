import { emptyVariant, fabricDraft, nextKey } from './quote-custom-sewing-draft';

import type { QuoteItemLineKind } from '../../../entities/quote/quote';
import type {
  QuoteCustomLineDraft,
  QuoteCustomSewingDraft,
  QuoteCustomVariantDraft,
} from '../../../forms/editor/quote-custom-sewing-draft';

const mapVariant = (
  draft: QuoteCustomSewingDraft,
  key: string,
  change: (variant: QuoteCustomVariantDraft) => QuoteCustomVariantDraft,
): QuoteCustomSewingDraft => ({
  ...draft,
  variants: draft.variants.map((x) => (x.key === key ? change(x) : x)),
});

/**
 * One more variant (R-36): a copy of the last one with its fabrics and metres, so the manager only swaps a fabric
 * («варіант 2 з Марафону»); empty when there is nothing to copy.
 */
export function addCustomVariant(draft: QuoteCustomSewingDraft): QuoteCustomSewingDraft {
  const last = draft.variants.at(-1);
  const variant = last
    ? {
        ...emptyVariant(),
        fabrics: last.fabrics.map((x) => ({ ...x, key: nextKey('fabric') })),
      }
    : emptyVariant();
  return { ...draft, variants: [...draft.variants, variant] };
}

export function removeCustomVariant(
  draft: QuoteCustomSewingDraft,
  key: string,
): QuoteCustomSewingDraft {
  return { ...draft, variants: draft.variants.filter((x) => x.key !== key) };
}

/** One recommended variant; choosing it again clears the mark. */
export function recommendCustomVariant(
  draft: QuoteCustomSewingDraft,
  key: string,
): QuoteCustomSewingDraft {
  return {
    ...draft,
    variants: draft.variants.map((x) => ({
      ...x,
      isRecommended: x.key === key ? !x.isRecommended : false,
    })),
  };
}

/** A fabric into one variant; the same fabric twice in a variant is ignored. */
export function addCustomFabric(
  draft: QuoteCustomSewingDraft,
  variantKey: string,
  fabric: { readonly id: number; readonly name: string },
): QuoteCustomSewingDraft {
  return mapVariant(draft, variantKey, (variant) =>
    variant.fabrics.some((x) => x.fabricId === fabric.id)
      ? variant
      : { ...variant, fabrics: [...variant.fabrics, fabricDraft(fabric.id, fabric.name, null)] },
  );
}

export function setCustomFabricMeters(
  draft: QuoteCustomSewingDraft,
  variantKey: string,
  fabricKey: string,
  meters: string,
): QuoteCustomSewingDraft {
  return mapVariant(draft, variantKey, (variant) => ({
    ...variant,
    fabrics: variant.fabrics.map((x) => (x.key === fabricKey ? { ...x, meters } : x)),
  }));
}

/** Another fabric in place of one in a variant, with the same metres; a fabric the variant has is ignored. */
export function replaceCustomFabric(
  draft: QuoteCustomSewingDraft,
  variantKey: string,
  fabricKey: string,
  fabric: { readonly id: number; readonly name: string },
): QuoteCustomSewingDraft {
  return mapVariant(draft, variantKey, (variant) =>
    variant.fabrics.some((x) => x.fabricId === fabric.id)
      ? variant
      : {
          ...variant,
          fabrics: variant.fabrics.map((x) =>
            x.key === fabricKey ? { ...x, fabricId: fabric.id, name: fabric.name } : x,
          ),
        },
  );
}

export function removeCustomFabric(
  draft: QuoteCustomSewingDraft,
  variantKey: string,
  fabricKey: string,
): QuoteCustomSewingDraft {
  return mapVariant(draft, variantKey, (variant) => ({
    ...variant,
    fabrics: variant.fabrics.filter((x) => x.key !== fabricKey),
  }));
}

export function addCustomLine(
  draft: QuoteCustomSewingDraft,
  line: {
    readonly kind: QuoteItemLineKind;
    readonly referenceId: number;
    readonly name: string;
    readonly unit: string;
    readonly needsMinutes: boolean;
  },
): QuoteCustomSewingDraft {
  const row: QuoteCustomLineDraft = {
    key: nextKey('line'),
    ...line,
    quantity: '1',
    minutes: '',
    costCode: null,
  };
  return { ...draft, lines: [...draft.lines, row] };
}
