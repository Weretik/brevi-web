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
