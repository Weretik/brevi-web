import { useGetCustomerNotesQuery } from '@admin/counterparties/data-access';
import { formatCardMoment } from '@admin/counterparties/model';
import { CardSection } from '@admin/shared/ui';
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';

import { CustomerNoteForm } from './customer-note-form';
import { customerError } from '../../errors/customer-error';

import type { CustomerNote } from '@admin/counterparties/model';

function caption(note: CustomerNote): string {
  const parts = [
    note.writtenAt ? formatCardMoment(note.writtenAt) : null,
    note.authorName,
    note.source === 'keepincrm' ? 'з KeepinCRM' : null,
  ];
  return parts.filter(Boolean).join(' · ');
}

/**
 * «Нотатки» of a client card (CP-002): «Додати нотатку», then the notes written in Brevi and the
 * KeepinCRM comments, notes and extra fields, newest first, each with its date and author.
 */
export function CustomerNotes({ customerPublicId }: { customerPublicId: string }) {
  const query = useGetCustomerNotesQuery(customerPublicId);
  const notes = query.currentData;
  return (
    <CardSection title="Нотатки">
      <CustomerNoteForm customerPublicId={customerPublicId} />
      {query.isFetching && !notes && <CircularProgress aria-label="Завантаження нотаток" />}
      {query.error && <Alert severity="error">{customerError(query.error)}</Alert>}
      {notes && notes.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Нотаток немає.
        </Typography>
      )}
      <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {notes?.map((note) => (
          <Box
            component="li"
            key={note.publicId}
            sx={{ borderBottom: 1, borderColor: 'divider', pb: 1.5 }}
          >
            {caption(note) && (
              <Typography variant="body2" color="text.secondary">
                {caption(note)}
              </Typography>
            )}
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
              {note.text}
            </Typography>
          </Box>
        ))}
      </Stack>
    </CardSection>
  );
}
