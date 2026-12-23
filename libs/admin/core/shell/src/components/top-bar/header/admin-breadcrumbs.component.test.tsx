import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AdminBreadcrumbs } from './admin-breadcrumbs';

const navigation = [
  {
    id: 'sewing',
    label: 'Швейний цех',
    items: [
      { id: 'orders', label: 'Виробничі завдання', to: '/production/orders' },
      { id: 'work', label: 'Журнал робіт', to: '/production/work' },
      { id: 'soon', label: 'Майбутній розділ' },
    ],
  },
];

function Path() {
  return <output>{useLocation().pathname}</output>;
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminBreadcrumbs navigation={navigation} />
      <Path />
    </MemoryRouter>,
  );
  return within(screen.getByRole('navigation', { name: 'Розташування' }));
}

describe('AdminBreadcrumbs', () => {
  it('shows the open page last, without a link', () => {
    const trail = renderAt('/production/orders');

    expect(trail.getByText('Виробничі завдання')).toHaveAttribute('aria-current', 'location');
    expect(trail.queryByRole('link')).not.toBeInTheDocument();
  });

  it('links back to the section from a page inside it', async () => {
    const trail = renderAt('/production/orders/7');

    await userEvent.click(trail.getByRole('link', { name: 'Виробничі завдання' }));

    expect(screen.getByRole('status')).toHaveTextContent('/production/orders');
  });

  it('opens the group pages from the keyboard and goes to the chosen one', async () => {
    const user = userEvent.setup();
    const trail = renderAt('/production/orders');

    await user.tab();
    expect(trail.getByRole('button', { name: 'Швейний цех' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Виробничі завдання',
      'Журнал робіт',
    ]);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('/production/work');
  });

  it('links home from a page outside the menu', () => {
    const trail = renderAt('/profile');

    expect(trail.getByRole('link', { name: 'Робочий стіл' })).toHaveAttribute('href', '/');
    expect(trail.getByRole('link', { name: 'Brevi' })).toHaveAttribute('href', '/');
  });
});
