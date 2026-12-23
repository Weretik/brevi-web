export interface FabricDeviation {
  /** Fact minus plan, metres; null when either is unknown. */
  difference: number | null;
  /** The fact is above the plan: shown red. */
  over: boolean;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** «Тканина план/факт» of an item: red only when the fact is above a known plan. */
export function fabricDeviation(plan: number | null, fact: number | null): FabricDeviation {
  if (plan === null || fact === null) return { difference: null, over: false };
  const difference = round(fact - plan);
  return { difference, over: difference > 0 };
}

/**
 * The plan of an item as its «Тканина» tab shows it. The metres stored on the item are only a fallback:
 * an order saved before the model had a norm keeps none, though the norm gives a plan today.
 */
export function itemFabricPlan(
  parts: readonly { planned: number }[] | undefined,
  stored: number | null,
): number | null {
  return parts?.length ? round(parts.reduce((sum, x) => sum + x.planned, 0)) : stored;
}
