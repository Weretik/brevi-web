import { describe, expect, it } from 'vitest';

import { customerSettlementVerdict } from './customer-settlement';

const money = (value: number) => `${value} грн`;

describe('customerSettlementVerdict', () => {
  it('says who owes whom and how much', () => {
    expect(customerSettlementVerdict(2000, money)).toEqual({
      tone: 'debt',
      text: 'Клієнт нам винен 2000 грн',
    });
    expect(customerSettlementVerdict(-2000, money)).toEqual({
      tone: 'overpaid',
      text: 'Ми винні клієнту 2000 грн (переплата)',
    });
  });

  it('calls less than a kopeck no debt', () => {
    expect(customerSettlementVerdict(0.004, money)).toEqual({
      tone: 'settled',
      text: 'Заборгованості немає',
    });
  });
});
