import { builtInStaffRoleOptions } from '@admin/users/model';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CreateStaffPanel } from './create-staff-panel';

const roleOptions = [
  ...builtInStaffRoleOptions,
  { name: 'custom-0123456789ab', title: 'Склад', locked: false },
];

describe('CreateStaffPanel', () => {
  it('checks the fields before sending', () => {
    const onSubmit = vi.fn();
    render(
      <CreateStaffPanel
        directorExists={false}
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        open
        roleOptions={roleOptions}
        submitting={false}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Створити' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Пароль має містити щонайменше 8 символів.')).toBeTruthy();
  });

  it('sends an admin account, stays open and empties the form for the next one', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    const onClose = vi.fn();
    render(
      <CreateStaffPanel
        directorExists={false}
        error={null}
        onClose={onClose}
        onSubmit={onSubmit}
        open
        roleOptions={roleOptions}
        submitting={false}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Імʼя/), { target: { value: 'Іван' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'ivan@brevi.com.ua' } });
    fireEvent.change(screen.getByLabelText('Телефон'), { target: { value: '+380 50 123 45 67' } });
    fireEvent.change(screen.getByLabelText(/Пароль/), { target: { value: 'password-1' } });
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Роль' }));
    fireEvent.click(screen.getByRole('option', { name: 'Адміністратор' }));
    fireEvent.click(screen.getByRole('button', { name: 'Створити' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'ivan@brevi.com.ua',
        fullName: 'Іван',
        role: 'Admin',
        password: 'password-1',
        phoneNumber: '+380 50 123 45 67',
      }),
    );
    expect((await screen.findByRole('status')).textContent).toContain('ivan@brevi.com.ua створено');
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Створити' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('does not offer a second director', () => {
    render(
      <CreateStaffPanel
        directorExists
        error={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        open
        roleOptions={roleOptions}
        submitting={false}
      />,
    );

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Роль' }));

    expect(screen.getByRole('option', { name: 'Директор' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('offers a role made on «Права доступу» by its title', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(
      <CreateStaffPanel
        directorExists
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        open
        roleOptions={roleOptions}
        submitting={false}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Імʼя/), { target: { value: 'Іван' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'ivan@brevi.com.ua' } });
    fireEvent.change(screen.getByLabelText(/Пароль/), { target: { value: 'password-1' } });
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Роль' }));
    fireEvent.click(screen.getByRole('option', { name: 'Склад' }));
    fireEvent.click(screen.getByRole('button', { name: 'Створити' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'custom-0123456789ab' }),
      ),
    );
  });
});
