import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CliTokensCard } from './cli-tokens-card';

import type { AccessToken } from '@admin/users/model';

const now = new Date('2026-12-17T10:00:00Z');
const token = (id: string, change: Partial<AccessToken> = {}): AccessToken => ({
  id,
  name: `Токен ${id}`,
  prefix: 'abcdefgh',
  createdAt: '2026-12-10T10:00:00Z',
  expiresAt: '2027-01-09T10:00:00Z',
  lastUsedAt: null,
  revokedAt: null,
  ...change,
});

const renderCard = (tokens: AccessToken[], onRevoke = vi.fn()) =>
  render(
    <CliTokensCard
      error={false}
      loading={false}
      now={now}
      onCreate={vi.fn()}
      onRetry={vi.fn()}
      onRevoke={onRevoke}
      tokens={tokens}
    />,
  );

describe('CliTokensCard', () => {
  it('shows the first characters, marks a revoked token and revokes only active ones', () => {
    const onRevoke = vi.fn();
    renderCard([token('1'), token('2', { revokedAt: '2026-12-11T10:00:00Z' })], onRevoke);

    expect(screen.getAllByText('brv_abcdefgh…')).toHaveLength(2);
    expect(screen.getByText('Відкликаний')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Відкликати токен Токен 2' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Відкликати токен Токен 1' }));
    expect(onRevoke).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
  });

  it('stops creating at five active tokens', () => {
    renderCard(['1', '2', '3', '4', '5'].map((id) => token(id)));

    expect(screen.getByRole('button', { name: 'Створити токен' })).toHaveProperty('disabled', true);
  });
});
