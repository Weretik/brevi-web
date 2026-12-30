import { cardKey, cardKindLabels } from '@admin/correspondence/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import {
  Autocomplete,
  Button,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { useState } from 'react';

import { useCardOptions } from './use-card-options';

import type { CardKind, LetterCardOption } from '@admin/correspondence/model';

interface Props {
  busy: boolean;
  onAttach: (option: LetterCardOption) => void;
}

const kinds: readonly CardKind[] = ['customer', 'lead'];

/** «Знайти картку»: any client or lead by its name, then «Прив’язати». */
export function CardPicker({ busy, onAttach }: Props) {
  const [kind, setKind] = useState<CardKind>('customer');
  const [picked, setPicked] = useState<LetterCardOption | null>(null);
  const { options, short, loading, error, search } = useCardOptions(kind);

  return (
    <Stack sx={{ gap: 1 }}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={kind}
        aria-label="Де шукати картку"
        disabled={busy}
        onChange={(_event, next: CardKind | null) => {
          if (!next) return;
          setKind(next);
          setPicked(null);
        }}
      >
        {kinds.map((value) => (
          <ToggleButton key={value} value={value}>
            {cardKindLabels[value]}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
        <Autocomplete
          key={kind}
          fullWidth
          size="small"
          options={options}
          value={picked}
          loading={loading}
          disabled={busy}
          getOptionLabel={(option) => option.name}
          getOptionKey={(option) => cardKey(option.card)}
          isOptionEqualToValue={(option, other) => cardKey(option.card) === cardKey(other.card)}
          filterOptions={(items) => items}
          noOptionsText={short ? 'Введіть щонайменше 2 літери назви' : 'Нічого не знайдено'}
          onInputChange={(_event, text, reason) => {
            if (reason === 'input') search(text);
          }}
          onChange={(_event, option) => setPicked(option)}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Знайти картку"
              error={Boolean(error)}
              helperText={
                error ? adminApiErrorMessage(error, 'Не вдалося знайти картки.') : undefined
              }
            />
          )}
        />
        <Button
          variant="contained"
          disabled={busy || !picked}
          onClick={() => picked && onAttach(picked)}
        >
          Прив’язати
        </Button>
      </Stack>
    </Stack>
  );
}
