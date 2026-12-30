import { cardKey, cardKindLabels, cardKindOf } from '@admin/correspondence/model';
import { Box, Button, Divider, Stack, Typography } from '@mui/material';

import { CardPicker } from './card-picker';

import type { LetterCardOption } from '@admin/correspondence/model';

interface Props {
  /** The cards that have the address of the letter; the person picks, the server never guesses. */
  cards: readonly LetterCardOption[];
  busy: boolean;
  onAttach: (option: LetterCardOption) => void;
}

/** «Прив’язати до картки»: the cards that fit, one press each, or any other client or lead. */
export function AttachLetter({ cards, busy, onAttach }: Props) {
  return (
    <Box component="section" aria-labelledby="attach-letter-title" sx={{ mb: 2 }}>
      <Typography id="attach-letter-title" variant="subtitle2" component="h3" sx={{ mb: 1 }}>
        Прив’язати до картки
      </Typography>
      <Stack sx={{ gap: 1.5 }}>
        {cards.length > 0 && (
          <Stack sx={{ gap: 1, alignItems: 'flex-start' }}>
            <Typography variant="body2" color="text.secondary">
              Адреса листа є в кількох картках:
            </Typography>
            {cards.map((option) => (
              <Button
                key={cardKey(option.card)}
                size="small"
                variant="outlined"
                disabled={busy}
                onClick={() => onAttach(option)}
              >
                {cardKindLabels[cardKindOf(option.card)]}: {option.name}
              </Button>
            ))}
          </Stack>
        )}
        <CardPicker busy={busy} onAttach={onAttach} />
      </Stack>
      <Divider sx={{ mt: 2 }} />
    </Box>
  );
}
