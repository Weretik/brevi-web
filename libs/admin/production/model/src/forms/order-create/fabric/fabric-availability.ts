import type { FabricNeed } from './fabric-need';

/** What the stock says about one asked pair; the same shape the warehouse answers with. */
export interface FabricStockPair {
  fabricCode: string;
  color: string;
  stock: number;
  /** Held by open tasks created earlier. */
  reserved: number;
  /** Stock minus what is held, not below zero. */
  free: number;
}

/** A row of «Тканина на завдання»: the need against the stock. */
export interface FabricAvailabilityRow extends FabricNeed {
  stock: number | null;
  reserved: number | null;
  free: number | null;
  /** What is left after the free metres; zero when they are enough, null while the stock is not known. */
  toOrder: number | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** The pairs to ask the stock about, as «КОД|колір», in the order of the needs. */
export const availabilityAsks = (needs: readonly FabricNeed[]): string[] =>
  needs.map((need) => `${need.fabricCode.trim()}|${need.color.trim()}`);

/**
 * The needs next to the answer of the stock (the same order as the asks). Without an answer the stock columns stay
 * empty, never zero: «0 м» would read as «нічого немає».
 */
export function availabilityRows(
  needs: readonly FabricNeed[],
  pairs: readonly FabricStockPair[] | null,
): FabricAvailabilityRow[] {
  return needs.map((need, index) => {
    const pair = pairs?.[index];
    return pair
      ? {
          ...need,
          stock: pair.stock,
          reserved: pair.reserved,
          free: pair.free,
          toOrder: round(Math.max(0, need.meters - pair.free)),
        }
      : { ...need, stock: null, reserved: null, free: null, toOrder: null };
  });
}
