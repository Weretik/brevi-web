import {
  useDeleteCustomerNoteMutation,
  useEditCustomerNoteMutation,
} from '@admin/counterparties/data-access';
import { useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { customerError } from '../../errors/customer-error';

import type { CustomerNote } from '@admin/counterparties/model';

/**
 * «Редагувати» and «Видалити» a note (правка 19.12 п.3): one note at a time, its draft text, the
 * problem of the last attempt and one requestId per attempt, kept on a retry and renewed after a
 * success.
 */
export function useCustomerNoteActions(customerPublicId: string) {
  const [editing, setEditing] = useState<CustomerNote | null>(null);
  const [deleting, setDeleting] = useState<CustomerNote | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [edit, editState] = useEditCustomerNoteMutation();
  const [remove, removeState] = useDeleteCustomerNoteMutation();
  const editId = useRequestId();
  const deleteId = useRequestId();

  function close() {
    setEditing(null);
    setDeleting(null);
    setError(null);
  }

  async function save() {
    if (!editing || text.trim() === '' || editState.isLoading) return;
    const intent = { customerId: customerPublicId, noteId: editing.publicId, text: text.trim() };
    setError(null);
    try {
      await edit({ ...intent, requestId: editId.forPayload(intent) }).unwrap();
      editId.renew();
      close();
    } catch (failure) {
      setError(customerError(failure));
    }
  }

  async function confirmDelete() {
    if (!deleting || removeState.isLoading) return;
    const intent = { customerId: customerPublicId, noteId: deleting.publicId };
    setError(null);
    try {
      await remove({ ...intent, requestId: deleteId.forPayload(intent) }).unwrap();
      deleteId.renew();
      close();
    } catch (failure) {
      setError(customerError(failure));
    }
  }

  return {
    editing,
    deleting,
    text,
    setText,
    error,
    saving: editState.isLoading,
    removing: removeState.isLoading,
    startEdit: (note: CustomerNote) => {
      setDeleting(null);
      setError(null);
      setText(note.text);
      setEditing(note);
    },
    askDelete: (note: CustomerNote) => {
      setEditing(null);
      setError(null);
      setDeleting(note);
    },
    close,
    save,
    confirmDelete,
  };
}

export type CustomerNoteActions = ReturnType<typeof useCustomerNoteActions>;
