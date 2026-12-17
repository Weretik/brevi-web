import { describe, expect, it } from 'vitest';

import { activityActorLabel } from './activity-labels';

describe('activityActorLabel', () => {
  it('marks a change made through the CLI as the person’s agent', () => {
    expect(activityActorLabel({ actorName: 'Дмитро', viaAgent: true })).toBe('Дмитро (агент)');
  });

  it('shows the name alone for a change made in the admin', () => {
    expect(activityActorLabel({ actorName: 'Дмитро', viaAgent: false })).toBe('Дмитро');
  });
});
