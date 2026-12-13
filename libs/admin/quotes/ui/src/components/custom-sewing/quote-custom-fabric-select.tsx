import { Autocomplete, Stack, TextField, Typography } from '@mui/material';

import type { QuoteCustomChoice } from './quote-custom-rows';

interface Props {
  /** The fabric in the row now. */
  fabric: { readonly id: number; readonly name: string };
  /** «Тканина 2: Варіант 1» for screen readers. */
  label: string;
  /** Active fabrics the variant does not have yet. */
  choices: readonly QuoteCustomChoice[];
  loading: boolean;
  onReplace: (choice: QuoteCustomChoice) => void;
}

/**
 * The fabric of a variant row as a search: choosing another fabric swaps it in place and keeps the metres (R-36), so
 * «варіант 2 з Марафону» is a copy of variant 1 with one fabric changed.
 */
export function QuoteCustomFabricSelect({ fabric, label, choices, loading, onReplace }: Props) {
  const current: QuoteCustomChoice = { id: fabric.id, label: fabric.name, hint: '' };
  return (
    <Autocomplete
      size="small"
      options={[current, ...choices]}
      value={current}
      loading={loading}
      disableClearable
      blurOnSelect
      isOptionEqualToValue={(option, value) => option.id === value.id}
      getOptionLabel={(choice) => choice.label}
      renderOption={(props, choice) => (
        <li {...props} key={choice.id}>
          <Stack>
            <Typography variant="body2">{choice.label}</Typography>
            {choice.hint && (
              <Typography variant="caption" color="text.secondary">
                {choice.hint}
              </Typography>
            )}
          </Stack>
        </li>
      )}
      onChange={(_event, choice) => {
        if (choice.id !== fabric.id) onReplace(choice);
      }}
      renderInput={(params) => (
        // The visible label stays short; screen readers hear which variant the fabric is in.
        <TextField
          {...params}
          label="Тканина"
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': label },
          }}
        />
      )}
      sx={{ flex: 1, minWidth: 0 }}
    />
  );
}
