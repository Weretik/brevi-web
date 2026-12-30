import { useGetCardLettersQuery } from '@admin/correspondence/data-access';
import { emptyLettersReason, letterKindLabels } from '@admin/correspondence/model';
import { ReferenceFilterChip } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { Alert, Button, Stack } from '@mui/material';
import { useState } from 'react';

import { LetterList } from './letter-list';
import { LetterRow } from './letter-row';
import { CardLetterDrawer } from '../letter/card-letter-drawer';

import type { LetterCard, LetterKind } from '@admin/correspondence/model';

const pageSize = 20;
const kinds: readonly LetterKind[] = ['all', 'incoming', 'outgoing'];

/**
 * «Листування» of a client or lead card (MAIL-001 R-06): letters of the managers' work Gmail with every e-mail of
 * the card, newest first, «Усі / Отримані / Надіслані». A row opens the letter. Mount it with a key of the card.
 */
export function CardLetters({ card }: { card: LetterCard }) {
  const [kind, setKind] = useState<LetterKind>('all');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useGetCardLettersQuery(
    { card, kind, page, pageSize },
    { refetchOnMountOrArgChange: true },
  );
  const items = list.data?.items ?? [];

  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {kinds.map((value) => (
          <ReferenceFilterChip
            key={value}
            label={letterKindLabels[value]}
            selected={kind === value}
            onClick={() => {
              setKind(value);
              setPage(1);
            }}
          />
        ))}
      </Stack>
      {list.isError ? (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(list.error, 'Не вдалося завантажити листування.')}
        </Alert>
      ) : (
        <LetterList
          label="Листування"
          empty={list.data ? emptyLettersReason(list.data, kind) : ''}
          isEmpty={items.length === 0}
          loading={list.isFetching}
          total={list.data?.total ?? 0}
          page={page}
          pageSize={pageSize}
          onPage={setPage}
        >
          {items.map((letter) => (
            <LetterRow
              key={letter.id}
              letter={letter}
              note={letter.attached ? 'Прив’язано вручну' : undefined}
              onOpen={() => setOpenId(letter.id)}
            />
          ))}
        </LetterList>
      )}
      {openId && <CardLetterDrawer id={openId} card={card} onClose={() => setOpenId(null)} />}
    </Stack>
  );
}
