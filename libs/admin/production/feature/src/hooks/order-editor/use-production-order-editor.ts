import { useUpdateProductionOrderMutation } from '@admin/production/data-access';
import {
  createProductionItemFormValues,
  orderHeaderValues,
  updateOrderBody,
  validateOrderHeader,
  validateProductionItem,
} from '@admin/production/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import { latestOrder } from './latest-order';

import type {
  ProductionItem,
  ProductionItemErrors,
  ProductionItemFormValues,
  ProductionOrder,
  ProductionOrderHeaderErrors,
  ProductionOrderHeaderValues,
} from '@admin/production/model';

type Editing =
  | { kind: 'header'; values: ProductionOrderHeaderValues }
  | { kind: 'item'; item: ProductionItem; values: ProductionItemFormValues };

/** The form as the server saved it. */
function savedEditing(editing: Editing, saved: ProductionOrder): Editing {
  if (editing.kind === 'header') return { kind: 'header', values: orderHeaderValues(saved) };
  const item = saved.items.find((x) => x.id === editing.item.id);
  return item ? { kind: 'item', item, values: createProductionItemFormValues(item) } : editing;
}

/**
 * Edits the order header or one item; the server keeps the history. A save keeps the
 * form open on the values and the version the server returned.
 */
export function useProductionOrderEditor(
  card: ProductionOrder | null,
  onSaved: (message: string) => void,
) {
  const [answer, setAnswer] = useState<ProductionOrder | null>(null);
  const order = latestOrder(card, answer);
  const { notice, showNotice, clearNotice } = useSavedNotice();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [headerErrors, setHeaderErrors] = useState<ProductionOrderHeaderErrors>({});
  const [itemErrors, setItemErrors] = useState<ProductionItemErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [update, updating] = useUpdateProductionOrderMutation();

  function open(next: Editing) {
    setEditing(next);
    clearNotice();
    setHeaderErrors({});
    setItemErrors({});
    setMessage(null);
  }

  async function save() {
    if (!order || !editing) return;
    let body;
    if (editing.kind === 'header') {
      const found = validateOrderHeader(editing.values);
      setHeaderErrors(found);
      if (Object.keys(found).length > 0) return;
      body = updateOrderBody(order, editing.values, null);
    } else {
      const found = validateProductionItem(editing.values, order.permissions.seesSewingRate);
      setItemErrors(found);
      if (Object.keys(found).length > 0) return;
      body = updateOrderBody(order, orderHeaderValues(order), {
        itemId: editing.item.id,
        values: editing.values,
      });
    }
    setMessage(null);
    try {
      const saved = await update({ id: order.id, body }).unwrap();
      setAnswer(saved);
      setEditing(savedEditing(editing, saved));
      const text = 'Зміни збережено.';
      showNotice(text);
      // The form of an item is on the page and says it itself; the page message is far above it.
      if (editing.kind === 'header') onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти завдання.'));
    }
  }

  return {
    editing,
    headerErrors,
    itemErrors,
    message,
    notice,
    saving: updating.isLoading,
    editHeader: () => order && open({ kind: 'header', values: orderHeaderValues(order) }),
    editItem: (item: ProductionItem) =>
      open({ kind: 'item', item, values: createProductionItemFormValues(item) }),
    changeHeader: (values: ProductionOrderHeaderValues) =>
      setEditing((current) => (current?.kind === 'header' ? { ...current, values } : current)),
    changeItem: (values: ProductionItemFormValues) =>
      setEditing((current) => (current?.kind === 'item' ? { ...current, values } : current)),
    close: () => setEditing(null),
    save,
  };
}
