import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerContacts } from './customer-contacts';

import type { CustomerContact } from '@admin/counterparties/model';

const olena: CustomerContact = {
  publicId: '22222222-2222-4222-8222-222222222222',
  name: 'Олена',
  position: 'Закупівлі',
  active: true,
  isPrimary: true,
  channels: [
    { kind: 'phone', value: '+380 50 111 22 33' },
    { kind: 'email', value: 'olena@example.test' },
  ],
};

const petro: CustomerContact = {
  publicId: '33333333-3333-4333-8333-333333333333',
  name: 'Петро',
  position: null,
  active: true,
  isPrimary: false,
  channels: [{ kind: 'phone', value: '0671234567' }],
};

afterEach(cleanup);

describe('CustomerContacts', () => {
  it('puts the primary contact first with its own phones and e-mails under the name', () => {
    render(<CustomerContacts contacts={[petro, olena]} canEdit={false} onEdit={vi.fn()} />);
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('Олена')).toBeVisible();
    expect(within(items[0]).getByText('основний · Закупівлі')).toBeVisible();
    expect(within(items[0]).getByRole('link', { name: '+380 50 111 22 33' })).toHaveAttribute(
      'href',
      'tel:+380501112233',
    );
    expect(within(items[0]).getByRole('link', { name: 'olena@example.test' })).toBeVisible();
    expect(within(items[1]).getByText('0671234567')).toBeVisible();
  });

  it('adds and edits contacts when editing is allowed', () => {
    const onEdit = vi.fn();
    render(<CustomerContacts contacts={[olena]} canEdit onEdit={onEdit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати контакт Олена' }));
    expect(onEdit).toHaveBeenCalledWith(olena);
    fireEvent.click(screen.getByRole('button', { name: 'Додати контакт' }));
    expect(onEdit).toHaveBeenLastCalledWith();
  });

  it('shows the empty state without buttons for a read-only client', () => {
    render(<CustomerContacts contacts={[]} canEdit={false} onEdit={vi.fn()} />);
    expect(screen.getByText('Контактів ще немає.')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
