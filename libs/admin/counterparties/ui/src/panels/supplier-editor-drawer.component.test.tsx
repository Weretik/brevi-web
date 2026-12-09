import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SupplierEditorDrawer } from './supplier-editor-drawer';

import type { SupplierDraft } from '@admin/counterparties/model';

const draft: SupplierDraft = {
  id: 101,
  name: 'Атлас',
  contactPerson: '',
  phoneNumber: '',
  notes: '',
  link: 'supplier.example',
  email: '',
  purchaseCategories: '',
  isActive: true,
};

afterEach(cleanup);

describe('SupplierEditorDrawer without API providers', () => {
  it('passes field changes and Enter submission to the feature callbacks', () => {
    const onChange = vi.fn();
    const onSave = vi.fn();
    render(
      <SupplierEditorDrawer
        mode="create"
        draft={draft}
        errors={{}}
        message={null}
        saving={false}
        onChange={onChange}
        onSave={onSave}
        onClose={vi.fn()}
        onEnableEditing={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Назва' }), {
      target: { value: 'Текстиль' },
    });
    expect(onChange).toHaveBeenCalledWith('name', 'Текстиль');
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Назва' }), { key: 'Enter' });
    expect(onSave).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Нотатки' }), { key: 'Enter' });
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('shows read-only data and requests editing without owning its state', async () => {
    const user = userEvent.setup();
    const onEnableEditing = vi.fn();
    render(
      <SupplierEditorDrawer
        mode="view"
        draft={draft}
        errors={{}}
        message={null}
        saving={false}
        onChange={vi.fn()}
        onSave={vi.fn()}
        onClose={vi.fn()}
        onEnableEditing={onEnableEditing}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Назва' })).toBeDisabled();
    expect(screen.getByRole('spinbutton', { name: 'ID' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'supplier.example' })).toHaveAttribute(
      'href',
      'https://supplier.example/',
    );
    await user.click(screen.getByRole('button', { name: 'Редагувати' }));
    expect(onEnableEditing).toHaveBeenCalledOnce();
    expect(screen.getByRole('textbox', { name: 'Назва' })).toBeDisabled();
  });

  it('adds «Фінанси» to the viewed card only when the feature passes it', async () => {
    const user = userEvent.setup();
    const props = {
      draft,
      errors: {},
      message: null,
      saving: false,
      onChange: vi.fn(),
      onSave: vi.fn(),
      onClose: vi.fn(),
      onEnableEditing: vi.fn(),
    };
    const { rerender } = render(<SupplierEditorDrawer mode="view" {...props} />);
    expect(screen.queryByRole('tab', { name: 'Фінанси' })).not.toBeInTheDocument();

    rerender(
      <SupplierEditorDrawer mode="view" {...props} finance={<p>Операції постачальника</p>} />,
    );
    expect(screen.queryByRole('tab', { name: 'Рахунки на закупку' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Фінанси' }));
    expect(screen.getByText('Операції постачальника')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Назва', hidden: true })).not.toBeVisible();
  });

  it('renders feature errors and disables submission while saving', () => {
    render(
      <SupplierEditorDrawer
        mode="edit"
        draft={draft}
        errors={{ name: 'Назва вже існує.' }}
        message="Не вдалося зберегти постачальника."
        saving
        onChange={vi.fn()}
        onSave={vi.fn()}
        onClose={vi.fn()}
        onEnableEditing={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося зберегти постачальника.');
    expect(screen.getByRole('textbox', { name: 'Назва' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Назва вже існує.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
  });
});
