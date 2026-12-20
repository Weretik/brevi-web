import { Stack, TextField } from '@mui/material';

interface Props {
  from: string | undefined;
  to: string | undefined;
  onChange: (period: { from?: string; to?: string }) => void;
}

/** «Відкрито від / до»: two dates, Kyiv days, both included; either can stay empty. */
export function DealPeriodFilter({ from, to, onChange }: Props) {
  return (
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
      <TextField
        type="date"
        size="small"
        label="Відкрито від"
        value={from ?? ''}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: to } }}
        onChange={(event) => onChange({ from: event.target.value || undefined, to })}
      />
      <TextField
        type="date"
        size="small"
        label="Відкрито до"
        value={to ?? ''}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: from } }}
        onChange={(event) => onChange({ from, to: event.target.value || undefined })}
      />
    </Stack>
  );
}
