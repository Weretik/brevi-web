import { leadClientReasons, newClient } from '@admin/leads/model';
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material';

import type { LeadClientMatch } from '@admin/leads/model';

interface Props {
  items: readonly LeadClientMatch[];
  /** The id of a client card, `new` or null while nothing is chosen. */
  choice: string | null;
  /** Why a new card may not be made; null when it may. */
  newRefusal: string | null;
  error?: string;
  disabled: boolean;
  onChange: (choice: string) => void;
}

const facts = (match: LeadClientMatch) =>
  [
    match.taxCode && `ЄДРПОУ / ІПН ${match.taxCode}`,
    match.responsibleName ? `відповідальний ${match.responsibleName}` : 'без відповідального',
  ]
    .filter(Boolean)
    .join(' · ');

function Choice({ title, lines }: { title: string; lines: readonly (string | null)[] }) {
  return (
    <>
      <Typography component="span" variant="body2" sx={{ display: 'block', fontWeight: 600 }}>
        {title}
      </Typography>
      {lines.map(
        (line) =>
          line && (
            <Typography
              key={line}
              component="span"
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block' }}
            >
              {line}
            </Typography>
          ),
      )}
    </>
  );
}

const row = { alignItems: 'flex-start', py: 0.75, mr: 0, '& .MuiRadio-root': { py: 0 } } as const;

/** Client cards that may already be the lead's company, and «Створити нову картку» (LEAD-003 R-02, R-04). */
export function LeadClientMatchList(props: Props) {
  const { items, choice, newRefusal, error, disabled, onChange } = props;
  return (
    <FormControl error={Boolean(error)} disabled={disabled}>
      <FormLabel id="lead-client-choice">Схожі клієнти вже є: оберіть картку</FormLabel>
      <RadioGroup
        aria-labelledby="lead-client-choice"
        value={choice ?? ''}
        onChange={(_, value) => onChange(value)}
      >
        {items.map((match) => (
          <FormControlLabel
            key={match.customerId}
            value={match.customerId}
            disabled={disabled || !match.active}
            control={<Radio size="small" />}
            sx={row}
            label={
              <Choice
                title={match.name}
                lines={[
                  facts(match),
                  leadClientReasons(match.reasons),
                  match.active ? null : 'Картка не використовується, обрати її не можна',
                ]}
              />
            }
          />
        ))}
        <FormControlLabel
          value={newClient}
          disabled={disabled || newRefusal !== null}
          control={<Radio size="small" />}
          sx={row}
          label={<Choice title="Створити нову картку" lines={[newRefusal]} />}
        />
      </RadioGroup>
      {error && <FormHelperText sx={{ mx: 0 }}>{error}</FormHelperText>}
    </FormControl>
  );
}
