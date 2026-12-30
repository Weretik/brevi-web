import { unsortedReason } from '@admin/correspondence/model';
import { ReferencePageHeader, ReferenceSearchBar } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Box, Button } from '@mui/material';

import { unsortedPageSize, useUnsortedLetters } from './use-unsorted-letters';
import { LetterList } from '../components/list/letter-list';
import { LetterRow } from '../components/list/letter-row';
import { MailboxPanel } from '../components/mailbox/mailbox-panel';
import { useMailbox } from '../components/mailbox/use-mailbox';
import { UnsortedLetterDrawer } from '../components/unsorted/unsorted-letter-drawer';
import { UnsortedToolbar } from '../components/unsorted/unsorted-toolbar';

/**
 * «Менеджер сервісу › Нерозібрані листи» (MAIL-001 R-01, R-08, R-09): the signed-in person's own work Gmail and its
 * letters that no card or several cards fit. Nobody else sees them. Sorting needs «Редагувати».
 */
export default function UnsortedLettersPage() {
  const mailbox = useMailbox();
  const page = useUnsortedLetters();
  const { canEdit } = usePageRights();
  const { hidden } = page.query;
  const nothing = page.query.search
    ? 'Нічого не знайдено.'
    : hidden
      ? 'Схованих листів немає.'
      : 'Нерозібраних листів немає.';

  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Менеджер сервісу"
        title="Нерозібрані листи"
        subtitle="Листи вашої робочої пошти без картки або з кількома картками. Їх бачите лише ви."
        actions={null}
      />
      <MailboxPanel state={mailbox} />
      <ReferenceSearchBar
        label="Пошук листів"
        placeholder="Знайти лист за темою, іменем або адресою…"
        value={page.text}
        onChange={page.setText}
      />
      <UnsortedToolbar
        hidden={hidden}
        selectedCount={page.selected.length}
        busy={page.busy}
        onHidden={page.setHidden}
        onMove={() => void page.moveSelected()}
      />
      {page.moveError && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {page.moveError}
        </Alert>
      )}
      {page.error ? (
        <Alert
          severity="error"
          action={<Button onClick={() => void page.reload()}>Повторити</Button>}
        >
          {page.error}
        </Alert>
      ) : (
        <LetterList
          label="Нерозібрані листи"
          empty={nothing}
          isEmpty={page.items.length === 0}
          loading={page.loading}
          total={page.total}
          page={page.query.page}
          pageSize={unsortedPageSize}
          onPage={page.setPage}
        >
          {page.items.map((item) => (
            <LetterRow
              key={item.letter.id}
              letter={item.letter}
              note={hidden ? undefined : unsortedReason(item)}
              selected={page.selected.includes(item.letter.id)}
              onSelect={canEdit ? (on) => page.select(item.letter.id, on) : undefined}
              onOpen={() => page.setOpen(item)}
            />
          ))}
        </LetterList>
      )}
      {page.open && (
        <UnsortedLetterDrawer
          key={page.open.letter.id}
          item={page.open}
          hidden={hidden}
          onClose={() => page.setOpen(null)}
        />
      )}
    </Box>
  );
}
