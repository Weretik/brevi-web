import {
  directionLabels,
  formatLetterMoment,
  letterSubject,
  peopleLabel,
} from '@admin/correspondence/model';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import { Box, ButtonBase, Checkbox, Stack, Typography } from '@mui/material';

import type { LetterSummary } from '@admin/correspondence/model';

export interface LetterRowProps {
  letter: LetterSummary;
  /** A second line under the text, such as why the letter waits. */
  note?: string;
  selected?: boolean;
  /** Without it the row has no checkbox. */
  onSelect?: (selected: boolean) => void;
  onOpen: () => void;
}

/** One letter: when, received or sent, with whom, the subject and the first words; the whole row opens it. */
export function LetterRow({ letter, note, selected = false, onSelect, onOpen }: LetterRowProps) {
  const subject = letterSubject(letter.subject);
  const people = peopleLabel(letter.correspondents);
  return (
    <Box
      component="li"
      sx={{ display: 'flex', alignItems: 'flex-start', borderBottom: 1, borderColor: 'divider' }}
    >
      {onSelect && (
        <Checkbox
          checked={selected}
          sx={{ mt: 0.5 }}
          slotProps={{ input: { 'aria-label': `Обрати лист «${subject}»` } }}
          onChange={(_event, checked) => onSelect(checked)}
        />
      )}
      <ButtonBase
        onClick={onOpen}
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'block',
          textAlign: 'left',
          pl: onSelect ? 0.5 : 2,
          pr: 2,
          py: 1.25,
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 0.25 }}
        >
          <Typography variant="caption" color="text.secondary">
            {directionLabels[letter.direction]} · {letter.managers.join(', ')}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            {formatLetterMoment(letter.sentAt)}
          </Typography>
        </Stack>
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, overflowWrap: 'anywhere', display: 'flex', gap: 0.5 }}
        >
          {subject}
          {letter.hasFiles && (
            <AttachFileOutlinedIcon fontSize="inherit" titleAccess="Є файли" sx={{ mt: 0.25 }} />
          )}
        </Typography>
        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
          {people}
        </Typography>
        {letter.snippet && (
          <Typography variant="body2" color="text.secondary" noWrap>
            {letter.snippet}
          </Typography>
        )}
        {note && (
          <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
            {note}
          </Typography>
        )}
      </ButtonBase>
    </Box>
  );
}
