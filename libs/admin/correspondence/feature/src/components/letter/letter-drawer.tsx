import { letterSubject } from '@admin/correspondence/model';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { Alert, Box, CircularProgress } from '@mui/material';

import { LetterView } from './letter-view';

import type { LetterCard, LetterDetail } from '@admin/correspondence/model';
import type { SavedNotice } from '@admin/references/ui';
import type { ReactNode } from 'react';

interface Props {
  letter: LetterDetail | undefined;
  error: unknown;
  card: LetterCard | null;
  notice: SavedNotice | null;
  /** Above the letter: what the person can do with it. */
  children?: ReactNode;
  readActions?: ReactNode;
  onClose: () => void;
}

/** The side panel of one letter; it only shows it, the actions come from where it was opened. */
export function LetterDrawer(props: Props) {
  const { letter, error, card, notice, children, readActions, onClose } = props;
  return (
    <ReferenceEditorDrawer
      titleId="letter-drawer-title"
      title={letter ? letterSubject(letter.subject) : 'Лист'}
      description="Лист з робочої пошти"
      paperWidth={680}
      readOnly
      notice={notice}
      readActions={readActions}
      onClose={onClose}
    >
      {error ? (
        <Alert severity="error">{adminApiErrorMessage(error, 'Не вдалося відкрити лист.')}</Alert>
      ) : letter ? (
        <>
          {children}
          <LetterView letter={letter} card={card} />
        </>
      ) : (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} aria-label="Завантаження листа" />
        </Box>
      )}
    </ReferenceEditorDrawer>
  );
}
