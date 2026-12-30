import { directionLabels, formatLetterMoment, peopleLabel } from '@admin/correspondence/model';
import { Box, Divider, Stack, Typography } from '@mui/material';

import { LetterFiles } from './letter-files';

import type { LetterCard, LetterDetail, LetterPerson } from '@admin/correspondence/model';

interface Props {
  letter: LetterDetail;
  card: LetterCard | null;
}

function People({ label, people }: { label: string; people: readonly LetterPerson[] }) {
  if (people.length === 0) return null;
  return (
    <>
      <Typography component="dt" variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography component="dd" variant="body2" sx={{ m: 0, overflowWrap: 'anywhere' }}>
        {peopleLabel(people)}
      </Typography>
    </>
  );
}

/** A letter: who, when, the text (never HTML or outside pictures) and the files. */
export function LetterView({ letter, card }: Props) {
  return (
    <Stack sx={{ gap: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {directionLabels[letter.direction]} {formatLetterMoment(letter.sentAt)} · пошта:{' '}
        {letter.managers.join(', ')}
      </Typography>
      <Box
        component="dl"
        sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 0.5 }}
      >
        <People label="Від" people={letter.from} />
        <People label="Кому" people={letter.to} />
        <People label="Копія" people={letter.cc} />
        <People label="Прихована копія" people={letter.bcc} />
      </Box>
      <Divider />
      <Typography
        variant="body1"
        component="div"
        sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
      >
        {letter.body || 'У листі немає тексту.'}
      </Typography>
      <LetterFiles letterId={letter.id} card={card} files={letter.files} />
    </Stack>
  );
}
