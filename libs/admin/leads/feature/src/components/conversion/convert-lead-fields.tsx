import { newClient } from '@admin/leads/model';
import { LeadClientMatchList } from '@admin/leads/ui';
import {
  Box,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import type { LeadConversionWindow } from '../../hooks/conversion/use-lead-conversion';
import type { LeadClientMatches, LeadDetail, LeadPerson } from '@admin/leads/model';

interface Props {
  lead: LeadDetail;
  matches: LeadClientMatches;
  conversion: LeadConversionWindow;
  managers: readonly LeadPerson[];
}

/** The choice of the client card, the manager of a lead without one, and what the card will get. */
export function ConvertLeadFields({ lead, matches, conversion, managers }: Props) {
  const { form, errors, choice, saving, change } = conversion;
  const contacts = [...matches.phones, ...matches.emails].join(', ');
  return (
    <>
      {matches.items.length === 0 ? (
        <Typography variant="body2">
          Схожих клієнтів не знайдено: буде створено нову картку «{lead.company}».
        </Typography>
      ) : (
        <LeadClientMatchList
          items={matches.items}
          choice={choice}
          newRefusal={conversion.newRefusal}
          error={errors.choice}
          disabled={saving}
          onChange={(value) => change({ choice: value, confirmNew: false })}
        />
      )}
      {choice === newClient && matches.items.length > 0 && (
        <Box>
          <FormControlLabel
            control={
              <Checkbox
                checked={form.confirmNew}
                disabled={saving}
                onChange={(_, checked) => change({ confirmNew: checked })}
              />
            }
            label="Це інша компанія"
          />
          {errors.confirmNew && <FormHelperText error>{errors.confirmNew}</FormHelperText>}
        </Box>
      )}
      {matches.needsResponsible && (
        <TextField
          select
          slotProps={{ inputLabel: { required: true } }}
          size="small"
          label="Відповідальний менеджер"
          value={form.responsibleUserId ?? ''}
          disabled={saving}
          error={Boolean(errors.responsibleUserId)}
          helperText={errors.responsibleUserId ?? 'У ліда немає менеджера'}
          onChange={(event) => change({ responsibleUserId: Number(event.target.value) })}
        >
          {managers.map((manager) => (
            <MenuItem key={manager.userId} value={manager.userId}>
              {manager.name}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Typography variant="body2" color="text.secondary">
        У картці клієнта будуть {contacts ? `контакти (${contacts}), ` : ''}дзвінки, коментар і
        завдання ліда.
        {choice !== null &&
          choice !== newClient &&
          ' Якщо в картці вже є відповідальний, він не зміниться.'}
      </Typography>
    </>
  );
}
