import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import NovaPoshtaSettingsPage from './nova-poshta-settings-page';

const fixture = vi.hoisted(() => ({
  status: {
    connected: false,
    lastRunAt: null as string | null,
    lastChecked: 0,
    lastChanged: 0,
    lastError: null as string | null,
    tracked: 3,
    total: 5,
  },
}));

vi.mock('@admin/shipping/data-access', () => ({
  useGetShippingStatusQuery: () => ({ data: fixture.status, isError: false, refetch: vi.fn() }),
}));

afterEach(cleanup);

describe('NovaPoshtaSettingsPage', () => {
  it('says why statuses are not refreshed without a key', () => {
    render(<NovaPoshtaSettingsPage />);

    expect(screen.getByText(/немає API-ключа/)).toBeInTheDocument();
    expect(screen.getByText(/Відстежується ТТН: 3 з 5/)).toBeInTheDocument();
  });

  it('shows the last run and its error once connected', () => {
    fixture.status = {
      ...fixture.status,
      connected: true,
      lastRunAt: '2026-12-19T09:00:00Z',
      lastChecked: 3,
      lastChanged: 1,
      lastError: 'Нова пошта не відповіла.',
    };
    render(<NovaPoshtaSettingsPage />);

    expect(screen.queryByText(/немає API-ключа/)).not.toBeInTheDocument();
    expect(screen.getByText(/не вдалося: Нова пошта не відповіла/)).toBeInTheDocument();
    expect(screen.getByText(/перевірено 3, змінилось 1/)).toBeInTheDocument();
  });
});
