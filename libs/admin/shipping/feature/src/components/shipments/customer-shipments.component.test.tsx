import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerShipments } from './customer-shipments';

const fixture = vi.hoisted(() => ({
  addresses: [] as unknown[],
  queries: [] as unknown[],
  page: { items: [] as unknown[], page: 1, pageSize: 20, total: 0, connected: true },
  createShipment: vi.fn(),
  refresh: vi.fn(),
}));

const idle = { isLoading: false };
vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerNamesQuery: () => ({ currentData: { legalEntities: [], aliases: [] } }),
}));
vi.mock('@admin/shipping/data-access', () => ({
  useGetCustomerAddressesQuery: () => ({
    data: fixture.addresses,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useGetCustomerShipmentsQuery: (query: unknown) => {
    fixture.queries.push(query);
    return { data: fixture.page, isFetching: false, isError: false, refetch: vi.fn() };
  },
  useCreateDeliveryAddressMutation: () => [vi.fn(), idle],
  useUpdateDeliveryAddressMutation: () => [vi.fn(), idle],
  useSetDefaultDeliveryAddressMutation: () => [vi.fn(), idle],
  useDeleteDeliveryAddressMutation: () => [vi.fn(), idle],
  useCreateShipmentMutation: () => [fixture.createShipment, idle],
  useUpdateShipmentMutation: () => [vi.fn(), idle],
  useDeleteShipmentMutation: () => [vi.fn(), idle],
  useRefreshShipmentStatusMutation: () => [fixture.refresh, idle],
}));

const branch = {
  id: 'a-1',
  kind: 'branch',
  city: 'Київ',
  point: '12',
  recipientName: 'Олена Коваль',
  recipientPhone: '380504698675',
  label: null,
  comment: null,
  isDefault: true,
  title: 'Київ, відділення №12',
  createdAt: '2026-12-19T10:00:00Z',
};

const shipment = {
  id: 's-1',
  waybillNumber: '20450000000001',
  sentOn: '2026-12-18',
  seats: 2,
  comment: null,
  address: { ...branch },
  legalEntity: { id: 'le-1', name: 'Папір-Мал ТОВ', taxCode: null },
  state: 'returned',
  statusText: 'Відмова від отримання',
  scheduledOn: null,
  receivedAt: null,
  checkedAt: '2026-12-19T09:00:00Z',
  canEdit: true,
  createdAt: '2026-12-18T10:00:00Z',
};

afterEach(() => {
  cleanup();
  fixture.addresses = [];
  fixture.queries = [];
  fixture.page = { items: [], page: 1, pageSize: 20, total: 0, connected: true };
  fixture.createShipment.mockReset();
});

describe('CustomerShipments', () => {
  it('shows the addresses and the waybills with Nova Poshta words', () => {
    fixture.addresses = [branch];
    fixture.page = { ...fixture.page, items: [shipment], total: 1 };
    render(<CustomerShipments customerPublicId="c-1" />);

    expect(screen.getAllByText('Київ, відділення №12').length).toBeGreaterThan(0);
    expect(screen.getByText('Основна')).toBeInTheDocument();
    expect(screen.getByText('20 4500 0000 0001')).toBeInTheDocument();
    expect(screen.getByText('Відмова від отримання')).toBeInTheDocument();
    expect(fixture.queries[0]).toEqual({ customerId: 'c-1', filter: 'all', page: 1, pageSize: 20 });
  });

  it('filters waybills in transit from the first page', async () => {
    render(<CustomerShipments customerPublicId="c-1" />);

    await userEvent.click(screen.getByRole('button', { name: 'В дорозі' }));

    expect(fixture.queries.at(-1)).toMatchObject({ filter: 'active', page: 1 });
  });

  it('waits for an address before «Додати ТТН» and says why statuses stand still', () => {
    fixture.page = { ...fixture.page, connected: false };
    render(<CustomerShipments customerPublicId="c-1" />);

    expect(screen.getByRole('button', { name: 'Додати ТТН' })).toBeDisabled();
    expect(screen.getByText(/Нову пошту не підключено/)).toBeInTheDocument();
    expect(screen.getByText('Адрес доставки ще немає')).toBeInTheDocument();
  });

  it('adds a waybill to the default address with a request id', async () => {
    fixture.addresses = [branch];
    fixture.createShipment.mockReturnValue({ unwrap: () => Promise.resolve(shipment) });
    render(<CustomerShipments customerPublicId="c-1" />);

    await userEvent.click(screen.getByRole('button', { name: 'Додати ТТН' }));
    const drawer = screen.getByRole('dialog');
    await userEvent.type(within(drawer).getByLabelText('Номер ТТН'), '2045 0000 0000 01');
    await userEvent.click(within(drawer).getByRole('button', { name: 'Зберегти' }));

    expect(fixture.createShipment).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: 'c-1',
        form: expect.objectContaining({
          waybillNumber: '2045 0000 0000 01',
          addressId: 'a-1',
          seats: '1',
        }),
        requestId: expect.any(String),
      }),
    );
  });

  it('hides «Додати» without the right to create on «Відправки»', () => {
    fixture.addresses = [branch];
    render(
      <PageRightsProvider can={(action, page) => page === 'shipments' && action !== 'create'}>
        <CustomerShipments customerPublicId="c-1" />
      </PageRightsProvider>,
    );

    expect(screen.queryByRole('button', { name: 'Додати ТТН' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Додати адресу' })).not.toBeInTheDocument();
  });
});
