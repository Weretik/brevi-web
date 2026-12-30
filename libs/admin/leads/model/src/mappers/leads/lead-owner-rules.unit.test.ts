import { describe, expect, it } from 'vitest';

import { canChangeLeadOwner, leadOwnerChoices } from './lead-owner-rules';

const managers = [
  { userId: 5, name: 'Анастасія' },
  { userId: 7, name: 'Олег' },
];
const manager = { userId: 5, isAdmin: false, canEdit: true };
const enabled = (choices: ReturnType<typeof leadOwnerChoices>) =>
  choices.filter((x) => !x.disabled).map((x) => x.userId);

describe('leadOwnerChoices', () => {
  it('lets a manager take a free lead only for himself', () => {
    const choices = leadOwnerChoices(null, managers, manager);
    expect(enabled(choices)).toEqual([null, 5]);
    expect(choices.find((x) => x.userId === 5)?.mine).toBe(true);
    expect(canChangeLeadOwner(choices, null)).toBe(true);
  });

  it('lets a manager free his own lead but not give it away', () => {
    expect(enabled(leadOwnerChoices(managers[0], managers, manager))).toEqual([null, 5]);
  });

  it('locks a lead another manager holds', () => {
    const choices = leadOwnerChoices(managers[1], managers, manager);
    expect(enabled(choices)).toEqual([]);
    expect(canChangeLeadOwner(choices, managers[1])).toBe(false);
  });

  it('lets Admin set anybody or free the lead', () => {
    const admin = { userId: 1, isAdmin: true, canEdit: true };
    expect(enabled(leadOwnerChoices(managers[1], managers, admin))).toEqual([null, 5, 7]);
  });

  it('locks everything without the edit right', () => {
    const viewer = { userId: 5, isAdmin: false, canEdit: false };
    expect(enabled(leadOwnerChoices(null, managers, viewer))).toEqual([]);
  });

  it('locks a lead that became a client, even for Admin', () => {
    const admin = { userId: 1, isAdmin: true, canEdit: true };
    expect(enabled(leadOwnerChoices(managers[0], managers, admin, true))).toEqual([]);
  });

  it('keeps an owner who is no longer a manager in the list', () => {
    const gone = { userId: 9, name: 'Звільнений' };
    const choices = leadOwnerChoices(gone, managers, manager);
    expect(choices.map((x) => x.userId)).toEqual([null, 9, 5, 7]);
  });
});
