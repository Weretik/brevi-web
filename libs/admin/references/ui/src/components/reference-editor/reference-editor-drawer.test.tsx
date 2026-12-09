import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ReferenceEditorDrawer } from '../../panels/reference-editor/reference-editor-drawer';

describe('ReferenceEditorDrawer', () => {
  it('exposes read-only content and switches to editing through its callback', () => {
    const onEdit = vi.fn();

    render(
      <ReferenceEditorDrawer
        titleId="reference-title"
        title="Тканина"
        description="Перегляд довідника"
        formId="reference-form"
        paperWidth={480}
        readOnly
        saving={false}
        onClose={vi.fn()}
        onEdit={onEdit}
        onSubmit={vi.fn()}
      >
        <div>Основна тканина</div>
      </ReferenceEditorDrawer>,
    );

    expect(screen.getByRole('dialog', { name: 'Тканина' })).toBeInTheDocument();
    expect(screen.getByText('Основна тканина')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    expect(onEdit).toHaveBeenCalledOnce();
  });
});

describe('ReferenceEditorDrawer without editor props', () => {
  it('is a view-only panel with «Закрити» alone and no form', () => {
    const onClose = vi.fn();

    render(
      <ReferenceEditorDrawer
        titleId="deal-title"
        title="Угода"
        description="Лише перегляд"
        paperWidth={640}
        readOnly
        onClose={onClose}
      >
        <div>Куртки для СТО</div>
      </ReferenceEditorDrawer>,
    );

    const panel = screen.getByRole('dialog', { name: 'Угода' });
    expect(screen.getByText('Куртки для СТО')).toBeInTheDocument();
    expect(panel.querySelector('form')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Редагувати' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
