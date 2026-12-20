import { useGetCustomerNotesQuery } from '@admin/counterparties/data-access';
import { CardSection } from '@admin/shared/ui';
import { Alert, CircularProgress, Stack, Typography } from '@mui/material';

import { CustomerNoteForm } from './customer-note-form';
import { CustomerNoteItem } from './customer-note-item';
import { DeleteCustomerNoteDialog } from './delete-customer-note-dialog';
import { customerError } from '../../errors/customer-error';
import { useCustomerNoteActions } from '../../hooks/customer-notes/use-customer-note-actions';

interface Props {
  customerPublicId: string;
  /** «Контрагенти» Edit: «Додати нотатку» and «Редагувати» (access audit 2026-12-20). */
  canEdit: boolean;
  /** «Контрагенти» Delete («Видаляти нотатки клієнтів»): «Видалити» with a confirmation. */
  canDelete: boolean;
}

/**
 * «Нотатки» of a client card (CP-002, правка 19.12 п.3): «Додати нотатку», then the notes written in
 * Brevi and the KeepinCRM comments, newest first, each with its date and author, «Редагувати» and
 * «Видалити». Adding and editing notes is «Контрагенти» Edit; deleting is a right of its own.
 * Editing keeps the date and the author.
 */
export function CustomerNotes({ customerPublicId, canEdit, canDelete }: Props) {
  const query = useGetCustomerNotesQuery(customerPublicId);
  const actions = useCustomerNoteActions(customerPublicId);
  const notes = query.currentData;
  return (
    <CardSection title="Нотатки">
      {canEdit && <CustomerNoteForm customerPublicId={customerPublicId} />}
      {query.isFetching && !notes && <CircularProgress aria-label="Завантаження нотаток" />}
      {query.error && <Alert severity="error">{customerError(query.error)}</Alert>}
      {notes && notes.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Нотаток немає.
        </Typography>
      )}
      <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {notes?.map((note) => (
          <CustomerNoteItem
            key={note.publicId}
            note={note}
            actions={actions}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        ))}
      </Stack>
      <DeleteCustomerNoteDialog actions={actions} />
    </CardSection>
  );
}
