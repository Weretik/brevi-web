import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import TelephonySettingsPage from '../../pages/telephony-settings-page';

const fixture = vi.hoisted(() => ({
  status: {
    apiConfigured: false,
    webhookConfigured: true,
    recentUntil: null,
    historyReachedAt: null,
    historyComplete: false,
    lastRunAt: null,
    lastError: null,
    callCount: 0,
  },
  create: vi.fn(),
}));

vi.mock('@admin/telephony/data-access', () => ({
  useGetTelephonyStatusQuery: () => ({ data: fixture.status, refetch: vi.fn() }),
  useGetInternalLinesQuery: () => ({
    data: {
      lines: [
        {
          id: 'l1',
          number: '901',
          staffUserId: 7,
          staffName: 'Олена Коваль',
          callCount: 3,
          binotelName: 'Olena',
        },
      ],
      unassigned: [{ number: '903', callCount: 5, binotelName: 'Ігор' }],
    },
    isFetching: false,
    refetch: vi.fn(),
  }),
  useGetTelephonyStaffQuery: () => ({
    data: [
      { id: 7, name: 'Олена Коваль' },
      { id: 8, name: 'Ігор Мельник' },
    ],
  }),
  useCreateInternalLineMutation: () => [fixture.create, { isLoading: false }],
  useUpdateInternalLineMutation: () => [vi.fn(), { isLoading: false }],
  useDeleteInternalLineMutation: () => [vi.fn(), { isLoading: false }],
}));

afterEach(() => {
  cleanup();
  fixture.create.mockReset();
});

function renderPage(canEdit: boolean) {
  render(
    <PageRightsProvider can={(action) => action !== 'edit' || canEdit}>
      <TelephonySettingsPage />
    </PageRightsProvider>,
  );
}

describe('TelephonySettingsPage', () => {
  it('shows only the problems with their reason, the lines and unassigned numbers', () => {
    renderPage(true);

    expect(screen.getByText(/Немає ключа і секрету API Binotel/)).toBeInTheDocument();
    expect(screen.queryByText(/Немає токена вебхука/)).not.toBeInTheDocument();
    expect(screen.getByText('Олена Коваль')).toBeInTheDocument();
    expect(screen.getByText('903')).toBeInTheDocument();
  });

  it('opens the drawer with an unassigned number filled in', async () => {
    renderPage(true);

    await userEvent.click(screen.getByRole('button', { name: 'Прив’язати' }));

    expect(screen.getByRole('dialog', { name: 'Новий внутрішній номер' })).toBeInTheDocument();
    expect(screen.getByLabelText('Внутрішній номер')).toHaveValue('903');
  });

  it('hides editing without the edit right', () => {
    renderPage(false);

    expect(screen.queryByRole('button', { name: 'Додати номер' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Прив’язати' })).not.toBeInTheDocument();
  });
});
