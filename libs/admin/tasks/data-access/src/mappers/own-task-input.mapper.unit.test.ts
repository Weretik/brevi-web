import { describe, expect, it } from 'vitest';

import { toCreateOwnTaskBody, toEditOwnTaskBody } from './own-task-input.mapper';

const customer = '6f9619ff-8b86-d011-b42d-00cf4fc964ff';
const values = {
  version: 4,
  action: 'call' as const,
  details: 'уточнити тираж',
  description: '  ',
  dueDate: '2026-12-20',
  dueTime: '10:00',
};

describe('own task input', () => {
  it('sends the title, the due moment and the client of the card', () => {
    const body = toCreateOwnTaskBody(values, customer);
    expect(body).toMatchObject({
      title: 'Подзвонити: уточнити тираж',
      description: null,
      customerPublicId: customer,
    });
    expect(new Date(body.dueAt).getTime()).toBe(new Date('2026-12-20T10:00').getTime());
    expect(toEditOwnTaskBody(values, customer).version).toBe(4);
  });

  it('sends the lead of a lead card', () => {
    expect(toCreateOwnTaskBody(values, null, 7)).toMatchObject({
      customerPublicId: null,
      leadId: 7,
    });
  });
});
