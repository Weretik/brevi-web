import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';

import { QuoteEditorItemPanels } from './quote-editor-item-panels';

import type { useQuoteEditor } from '../../hooks/editor/use-quote-editor';
import type { QuoteItemDraft } from '@admin/quotes/model';

vi.mock('../custom-sewing/quote-custom-sewing-drawer', () => ({
  QuoteCustomSewingDrawer: ({ onDone }: { onDone: (item: QuoteItemDraft) => void }) => (
    <button type="button" onClick={() => onDone({ key: 'new-1' } as QuoteItemDraft)}>
      Додати в КП
    </button>
  ),
}));

it('changes the item «Виріб з нуля» has just added on the next press, never adds it twice', () => {
  const addItems = vi.fn();
  const updateItem = vi.fn();
  const onClose = vi.fn();
  function Page() {
    const [items, setItems] = useState<QuoteItemDraft[]>([]);
    const editor = {
      quote: null,
      draft: { items },
      addItems: (next: QuoteItemDraft[]) => {
        addItems(next);
        setItems(next);
      },
      updateItem,
    } as unknown as ReturnType<typeof useQuoteEditor>;
    return <QuoteEditorItemPanels panel={{ kind: 'custom' }} editor={editor} onClose={onClose} />;
  }
  render(<Page />);

  fireEvent.click(screen.getByRole('button'));
  fireEvent.click(screen.getByRole('button'));

  expect(addItems).toHaveBeenCalledTimes(1);
  expect(updateItem).toHaveBeenCalledWith('new-1', { key: 'new-1' });
  expect(onClose).not.toHaveBeenCalled();
});
