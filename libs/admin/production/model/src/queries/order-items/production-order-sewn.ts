export interface SewnProgress {
  sewn: number;
  cut: number;
  quantity: number;
}

/** Totals of the items whose work is known; an item without work data (no access, not loaded) is left out. */
export function orderSewnTotals(items: readonly (SewnProgress | null | undefined)[]) {
  const known = items.filter((x): x is SewnProgress => !!x);
  return {
    known: known.length,
    sewn: known.reduce((sum, x) => sum + x.sewn, 0),
    cut: known.reduce((sum, x) => sum + x.cut, 0),
    quantity: known.reduce((sum, x) => sum + x.quantity, 0),
  };
}
