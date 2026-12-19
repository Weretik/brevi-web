/** Who owes whom on a client card's «Взаєморозрахунки» (правка 19.12 п.22). */
export type CustomerSettlementTone = 'debt' | 'overpaid' | 'settled';

export interface CustomerSettlementVerdict {
  readonly tone: CustomerSettlementTone;
  /** «Клієнт нам винен 2 000,00 ₴», «Ми винні клієнту 2 000,00 ₴ (переплата)», «Заборгованості немає». */
  readonly text: string;
}

/**
 * The remainder in words: positive is what the client owes, negative an overpayment. Less than a
 * kopeck either way is no debt.
 */
export function customerSettlementVerdict(
  remainder: number,
  money: (value: number) => string,
): CustomerSettlementVerdict {
  if (Math.abs(remainder) < 0.005) return { tone: 'settled', text: 'Заборгованості немає' };
  return remainder > 0
    ? { tone: 'debt', text: `Клієнт нам винен ${money(remainder)}` }
    : { tone: 'overpaid', text: `Ми винні клієнту ${money(-remainder)} (переплата)` };
}
