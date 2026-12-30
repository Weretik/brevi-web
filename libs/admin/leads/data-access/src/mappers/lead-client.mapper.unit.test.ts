import { describe, expect, it } from 'vitest';

import { mapLeadClientMatches, toConvertLeadInput } from './lead-client.mapper';

describe('lead client mappers', () => {
  it('reads the matches of a lead', () => {
    const matches = mapLeadClientMatches({
      items: [
        {
          customerPublicId: 'c1',
          name: 'Альфа',
          taxCode: null,
          responsibleName: null,
          active: true,
          isSame: false,
          reasons: ['Phone'],
        },
      ],
      needsResponsible: true,
      phones: ['1'],
      emails: [],
    });
    expect(matches.items[0]).toMatchObject({ customerId: 'c1', reasons: ['Phone'] });
    expect(matches.needsResponsible).toBe(true);
  });

  it('sends an empty code as null and a new card as no client', () => {
    const conversion = {
      customerId: null,
      taxCode: ' ',
      responsibleUserId: 7,
      confirmNew: true,
    };
    expect(toConvertLeadInput(conversion, 3, 'r1')).toEqual({
      requestId: 'r1',
      version: 3,
      customerPublicId: null,
      taxCode: null,
      responsibleUserId: 7,
      confirmNew: true,
    });
  });
});
