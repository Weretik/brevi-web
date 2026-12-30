import { useGetUnsortedLetterQuery } from '@admin/correspondence/data-access';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Button } from '@mui/material';

import { AttachLetter } from './attach-letter';
import { useSortLetter } from './use-sort-letter';
import { LetterDrawer } from '../letter/letter-drawer';

import type { UnsortedLetter } from '@admin/correspondence/model';

interface Props {
  item: UnsortedLetter;
  hidden: boolean;
  onClose: () => void;
}

/** A letter of «Нерозібрані листи»: attach it to a card, hide it, or take it back (MAIL-001 R-09). */
export function UnsortedLetterDrawer({ item, hidden, onClose }: Props) {
  const { id } = item.letter;
  const letter = useGetUnsortedLetterQuery(id);
  const sort = useSortLetter(id, hidden ? 'hidden' : 'unsorted');
  const { canEdit } = usePageRights();
  const waiting = sort.place === 'unsorted';

  return (
    <LetterDrawer
      letter={letter.data}
      error={letter.error}
      card={null}
      notice={sort.notice}
      onClose={onClose}
      readActions={
        canEdit ? (
          <Button
            disabled={sort.busy}
            onClick={() => void (waiting ? sort.hide() : sort.giveBack())}
          >
            {waiting ? 'Сховати' : 'Повернути в нерозібрані'}
          </Button>
        ) : undefined
      }
    >
      {sort.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {sort.error}
        </Alert>
      )}
      {canEdit && waiting && (
        <AttachLetter
          cards={item.cards}
          busy={sort.busy}
          onAttach={(option) => void sort.attach(option)}
        />
      )}
    </LetterDrawer>
  );
}
