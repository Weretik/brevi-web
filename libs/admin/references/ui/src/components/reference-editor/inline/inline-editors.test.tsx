import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InlineEditors } from './inline-editors';
import { ReferenceEditorDrawer } from '../drawer/reference-editor-drawer';
import { useSavedNotice } from '../drawer/use-saved-notice';

const onChange = vi.fn();

function Form({ onClose = () => undefined }: { onClose?: () => void }) {
  const { notice, showNotice } = useSavedNotice();
  return (
    <ReferenceEditorDrawer
      titleId="form-title"
      title="Відвантажити"
      description="Форма"
      formId="form"
      paperWidth={480}
      readOnly={false}
      saving={false}
      notice={notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={() => showNotice('Записано.')}
    >
      <input aria-label="Кількість" />
    </ReferenceEditorDrawer>
  );
}

describe('InlineEditors', () => {
  it('draws an editor as a block of the page, not a dialog, and focuses it', () => {
    render(
      <InlineEditors onChange={onChange}>
        <Form />
      </InlineEditors>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Відвантажити' })).toHaveFocus();
  });

  it('says a form is open, has unsaved changes, is saved and is closed', () => {
    const { rerender } = render(
      <InlineEditors onChange={onChange}>
        <Form />
      </InlineEditors>,
    );
    expect(onChange).toHaveBeenLastCalledWith({ open: true, dirty: false });
    fireEvent.change(screen.getByLabelText('Кількість'), { target: { value: '4' } });
    expect(onChange).toHaveBeenLastCalledWith({ open: true, dirty: true });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(onChange).toHaveBeenLastCalledWith({ open: true, dirty: false });
    rerender(<InlineEditors onChange={onChange}>{null}</InlineEditors>);
    expect(onChange).toHaveBeenLastCalledWith({ open: false, dirty: false });
  });

  it('stays a side panel outside of the provider', () => {
    render(<Form />);
    expect(screen.getByRole('dialog', { name: 'Відвантажити' })).toBeInTheDocument();
  });
});
