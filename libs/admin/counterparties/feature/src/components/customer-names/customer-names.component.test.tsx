import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CustomerNames } from './customer-names';

import type { CustomerDetail } from '@admin/counterparties/model';

const fixture = vi.hoisted(() => ({
  names: {
    legalEntities: [
      {
        id: 'mal',
        name: 'Папір-Мал ТОВ',
        taxCode: '12345678',
        iban: null,
        address: 'Київ',
        isPrimary: true,
      },
      {
        id: 'product',
        name: 'Папір Продакт',
        taxCode: '87654321',
        iban: null,
        address: null,
        isPrimary: false,
      },
    ],
    aliases: [{ id: 'alias', name: 'Папір' }],
  },
  saveEntity: vi.fn(),
  removeEntity: vi.fn(),
  saveAlias: vi.fn(),
  removeAlias: vi.fn(),
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerNamesQuery: () => ({
    currentData: fixture.names,
    isFetching: false,
    isError: false,
    error: undefined,
  }),
  useSaveLegalEntityMutation: () => [fixture.saveEntity, { isLoading: false }],
  useDeleteLegalEntityMutation: () => [fixture.removeEntity, { isLoading: false }],
  useSaveCustomerAliasMutation: () => [fixture.saveAlias, { isLoading: false }],
  useDeleteCustomerAliasMutation: () => [fixture.removeAlias, { isLoading: false }],
}));

const customer = { publicId: 'client', displayName: 'Папір-Мал', revision: 4 } as CustomerDetail;
const ok = () => ({ unwrap: () => Promise.resolve(customer) });
const refused = (message: string) => ({
  unwrap: () => Promise.reject({ code: 'Conflict', status: 409, message, fieldErrors: {} }),
});

afterEach(cleanup);
beforeEach(() => {
  for (const mock of [
    fixture.saveEntity,
    fixture.removeEntity,
    fixture.saveAlias,
    fixture.removeAlias,
  ])
    mock.mockReset().mockImplementation(ok);
});

describe('CustomerNames (CP-004)', () => {
  it('lists every legal entity with its code and the other names', () => {
    render(<CustomerNames customer={customer} canEdit />);
    const entities = within(screen.getByRole('list', { name: 'Юридичні особи' }));
    expect(entities.getByText('Папір-Мал ТОВ')).toBeInTheDocument();
    expect(entities.getByText('Основна')).toBeInTheDocument();
    expect(entities.getByText('ЄДРПОУ / ІПН 87654321')).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Інші назви' })).getByText('Папір'),
    ).toBeInTheDocument();
  });

  it('adds a legal entity against the current revision of the card', async () => {
    render(<CustomerNames customer={customer} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: 'Додати юрособу' }));
    const panel = within(screen.getByRole('dialog', { name: 'Нова юрособа' }));
    fireEvent.change(panel.getByLabelText(/Назва юрособи/), { target: { value: 'ФОП Мал' } });
    fireEvent.change(panel.getByLabelText('ЄДРПОУ / ІПН'), { target: { value: '12' } });
    fireEvent.click(panel.getByRole('button', { name: 'Зберегти' }));
    expect(
      await panel.findByText('ЄДРПОУ — 8 цифр, ІПН — 10, код платника ПДВ — 12.'),
    ).toBeInTheDocument();
    expect(fixture.saveEntity).not.toHaveBeenCalled();

    fireEvent.change(panel.getByLabelText('ЄДРПОУ / ІПН'), { target: { value: '1234567890' } });
    fireEvent.click(panel.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() =>
      expect(fixture.saveEntity).toHaveBeenCalledWith({
        customerId: 'client',
        revision: 4,
        draft: { name: 'ФОП Мал', taxCode: '1234567890', iban: '', address: '', isPrimary: false },
        requestId: expect.any(String),
      }),
    );
  });

  it('keeps the panel open and names the card that has the code; a retry repeats the request', async () => {
    fixture.saveEntity.mockImplementation(() => refused('Код уже записаний у клієнта «Інший».'));
    render(<CustomerNames customer={customer} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати Папір Продакт' }));
    const panel = within(screen.getByRole('dialog', { name: 'Редагувати юрособу' }));
    fireEvent.change(panel.getByLabelText('ЄДРПОУ / ІПН'), { target: { value: '11111111' } });
    fireEvent.click(panel.getByRole('button', { name: 'Зберегти' }));
    expect(await panel.findByText('Код уже записаний у клієнта «Інший».')).toBeInTheDocument();
    fireEvent.click(panel.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(fixture.saveEntity).toHaveBeenCalledTimes(2));
    const [first, second] = fixture.saveEntity.mock.calls.map(([intent]) => intent);
    expect(first.legalEntityId).toBe('product');
    expect(second.requestId).toBe(first.requestId);
  });

  it('adds another name', async () => {
    render(<CustomerNames customer={customer} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: 'Додати назву' }));
    const panel = within(screen.getByRole('dialog', { name: 'Інша назва клієнта' }));
    fireEvent.change(panel.getByLabelText(/Назва/), { target: { value: ' Папір-Мал-Продакт ' } });
    fireEvent.click(panel.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() =>
      expect(fixture.saveAlias).toHaveBeenCalledWith(
        expect.objectContaining({ customerId: 'client', revision: 4, name: 'Папір-Мал-Продакт' }),
      ),
    );
  });

  it('removes a legal entity only after the confirmation', async () => {
    render(<CustomerNames customer={customer} canEdit />);
    fireEvent.click(screen.getByRole('button', { name: 'Видалити Папір Продакт' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Видалити юрособу?' }));
    expect(fixture.removeEntity).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole('button', { name: 'Видалити' }));
    await waitFor(() =>
      expect(fixture.removeEntity).toHaveBeenCalledWith(
        expect.objectContaining({ legalEntityId: 'product', revision: 4 }),
      ),
    );
  });

  it('is read-only without the edit right', () => {
    render(<CustomerNames customer={customer} canEdit={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
