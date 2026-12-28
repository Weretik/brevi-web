import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SavedWriteOffs } from './saved-write-offs';

import type { FabricIssue } from '@admin/warehouse/model';

afterEach(cleanup);

const issue = (patch: Partial<FabricIssue> = {}): FabricIssue => {
  const compared = (color: string, plan: number, actual: number) => ({
    planFabricCode: 'FAB-064',
    planColorKey: color.toLowerCase(),
    color,
    plan,
    actual,
    difference: actual - plan,
    perProduct: actual / 10,
  });
  return {
    id: 1,
    issuedOn: '2026-12-28',
    isReversed: false,
    issuedQuantity: null,
    usedProducts: 10,
    comparison: [compared('Темно-сірий', 13.5, 14), compared('Чорний', 15.5, 15)],
    lines: [{ isVoided: false }],
    ...patch,
  } as FabricIssue;
};

describe('SavedWriteOffs', () => {
  it('shows the products of a write-off and the difference of each colour', () => {
    render(<SavedWriteOffs issues={[issue()]} />);
    expect(screen.getByText('28.12.2026 · на 10 шт.')).toBeTruthy();
    expect(screen.getByText('Перевитрата 0,5 м')).toBeTruthy();
    expect(screen.getByText('Економія 0,5 м')).toBeTruthy();
  });

  it('leaves out records without the number, reversed and cancelled ones', () => {
    const { container } = render(
      <SavedWriteOffs
        issues={[
          issue({ usedProducts: null }),
          issue({ id: 2, isReversed: true }),
          issue({ id: 3, lines: [{ isVoided: true }] as FabricIssue['lines'] }),
        ]}
      />,
    );
    expect(container.textContent).toBe('');
  });
});
