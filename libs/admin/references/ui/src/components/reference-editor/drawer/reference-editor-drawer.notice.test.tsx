import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ReferenceEditorDrawer } from './reference-editor-drawer';
import { useSavedNotice } from './use-saved-notice';

const onClose = vi.fn();

function Panel() {
  const { notice, showNotice } = useSavedNotice();
  return (
    <ReferenceEditorDrawer
      titleId="panel-title"
      title="Колір"
      description="Форма"
      formId="panel-form"
      paperWidth={480}
      readOnly={false}
      saving={false}
      notice={notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={() => showNotice('Колір збережено.')}
    >
      <div>Поля</div>
    </ReferenceEditorDrawer>
  );
}

const save = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

afterEach(() => {
  vi.useRealTimers();
  onClose.mockReset();
});

describe('ReferenceEditorDrawer after a save', () => {
  it('stays open, says it is saved and is closed only by the person', () => {
    render(<Panel />);
    expect(screen.getByRole('button', { name: 'Скасувати' })).toBeInTheDocument();
    save();
    expect(screen.getByRole('status')).toHaveTextContent('Колір збережено.');
    expect(screen.getByText('Поля')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('hides the notice after a few seconds and shows it again for the next save', () => {
    vi.useFakeTimers();
    render(<Panel />);
    save();
    act(() => void vi.advanceTimersByTime(6000));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    save();
    expect(screen.getByRole('status')).toHaveTextContent('Колір збережено.');
  });
});
