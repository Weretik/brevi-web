import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerLeads } from './customer-leads';

import type { CustomerLead } from '@admin/leads/model';

const query = vi.hoisted(() => vi.fn());
vi.mock('@admin/leads/data-access', () => ({ useGetCustomerLeadsQuery: query }));
afterEach(cleanup);

const person = { userId: 5, name: 'Анастасія' };
const lead: CustomerLead = {
  id: 9,
  company: 'Альфа',
  source: 'Manual',
  owner: person,
  convertedAt: '2026-12-30T10:00:00Z',
  convertedBy: person,
  note: 'Просили жилети',
  calls: [
    {
      id: 1,
      by: person,
      at: '2026-12-29T10:00:00Z',
      resultName: 'Розмова',
      outcome: 'Talking',
      comment: 'Чекають КП',
      nextContactAt: null,
    },
  ],
};
const renderLeads = () =>
  render(
    <MemoryRouter>
      <CustomerLeads customerPublicId="c1" />
    </MemoryRouter>,
  );

describe('«Історія ліда» of a client card', () => {
  it('shows the note and the calls with a link to the lead', () => {
    query.mockReturnValue({ currentData: [lead], isError: false });
    renderLeads();
    expect(query).toHaveBeenCalledWith('c1');
    expect(screen.getByRole('link', { name: 'Альфа' })).toHaveAttribute(
      'href',
      '/crm/leads?lead=9',
    );
    expect(screen.getByText('Просили жилети')).toBeVisible();
    expect(screen.getByText('Чекають КП')).toBeVisible();
  });

  it('takes no place in a card without leads', () => {
    query.mockReturnValue({ currentData: [], isError: false });
    const { container } = renderLeads();
    expect(container).toBeEmptyDOMElement();
  });

  it('says when it could not be read', () => {
    query.mockReturnValue({ isError: true, error: {}, refetch: vi.fn() });
    renderLeads();
    expect(screen.getByText('Не вдалося завантажити історію ліда.')).toBeVisible();
  });
});
