import { useGetCardLetterQuery, useReturnLettersMutation } from '@admin/correspondence/data-access';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Button } from '@mui/material';

import { LetterDrawer } from './letter-drawer';

import type { LetterCard } from '@admin/correspondence/model';

interface Props {
  id: string;
  card: LetterCard;
  onClose: () => void;
}

/**
 * A letter opened from a card. «Повернути в нерозібрані» undoes a wrong attaching: only for the owner of the mailbox
 * (`canReturn`) with «Редагувати» on `unsorted-letters`.
 */
export function CardLetterDrawer({ id, card, onClose }: Props) {
  const letter = useGetCardLetterQuery({ id, card });
  const [giveBack, returned] = useReturnLettersMutation();
  const { notice, showNotice } = useSavedNotice();
  const { can } = usePageRights();
  const canReturn =
    letter.data?.canReturn && !returned.isSuccess && can('edit', 'unsorted-letters');

  const onReturn = async () => {
    const result = await giveBack([id]);
    if (!result.error) showNotice('Лист повернуто в «Нерозібрані листи».');
  };

  return (
    <LetterDrawer
      letter={letter.data}
      error={letter.error}
      card={card}
      notice={notice}
      onClose={onClose}
      readActions={
        canReturn ? (
          <Button disabled={returned.isLoading} onClick={() => void onReturn()}>
            Повернути в нерозібрані
          </Button>
        ) : undefined
      }
    >
      {returned.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {adminApiErrorMessage(returned.error, 'Не вдалося повернути лист.')}
        </Alert>
      )}
    </LetterDrawer>
  );
}
