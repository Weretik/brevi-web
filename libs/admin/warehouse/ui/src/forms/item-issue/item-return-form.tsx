import { ReferenceFormSection } from '@admin/references/ui';
import {
  chooseReturnPair,
  formatMeters,
  itemPairKey,
  returnablePairs,
  returnedMeters,
} from '@admin/warehouse/model';
import { MenuItem, Stack, TextField, Typography } from '@mui/material';

import type {
  ItemFabricPair,
  ItemReturnErrors,
  ItemReturnFormValues,
} from '@admin/warehouse/model';

interface Props {
  values: ItemReturnFormValues;
  errors: ItemReturnErrors;
  pairs: readonly ItemFabricPair[];
  disabled: boolean;
  onChange: (values: ItemReturnFormValues) => void;
}

/** «Повернення на склад»: which pair, how much of it was really used, the day the rest came back. */
export function ItemReturnForm({ values, errors, pairs, disabled, onChange }: Props) {
  const set = (patch: Partial<ItemReturnFormValues>) => onChange({ ...values, ...patch });
  const returned = returnedMeters(values, pairs);
  return (
    <Stack sx={{ gap: 2 }}>
      <ReferenceFormSection title="Тканина">
        <TextField
          select
          label="Тканина й колір"
          required
          value={values.pairKey}
          error={Boolean(errors.pairKey)}
          helperText={errors.pairKey ?? 'Лише те, що списано на цю позицію.'}
          disabled={disabled}
          onChange={(event) => set(chooseReturnPair(event.target.value, pairs))}
        >
          {returnablePairs(pairs).map((pair) => (
            <MenuItem key={itemPairKey(pair)} value={itemPairKey(pair)}>
              {pair.fabricCode} · {pair.color} — списано {formatMeters(pair.consumed)}
            </MenuItem>
          ))}
        </TextField>
      </ReferenceFormSection>
      <ReferenceFormSection title="Повернення">
        <TextField
          label="Фактично використано, м"
          required
          value={values.used}
          error={Boolean(errors.used)}
          helperText={errors.used ?? 'Скільки справді пішло на вироби. Решта повернеться на склад.'}
          disabled={disabled}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          onChange={(event) => set({ used: event.target.value })}
        />
        {returned !== null && (
          <Typography variant="body2" role="status" sx={{ fontWeight: 600 }}>
            Повернеться на склад: {formatMeters(returned)}
          </Typography>
        )}
        <TextField
          label="Дата повернення"
          type="date"
          required
          value={values.returnedOn}
          error={Boolean(errors.returnedOn)}
          helperText={errors.returnedOn ?? 'День, коли тканину реально повернули на склад.'}
          disabled={disabled}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => set({ returnedOn: event.target.value })}
        />
        <TextField
          label="Примітка"
          value={values.note}
          error={Boolean(errors.note)}
          helperText={errors.note}
          disabled={disabled}
          multiline
          minRows={2}
          onChange={(event) => set({ note: event.target.value })}
        />
      </ReferenceFormSection>
    </Stack>
  );
}
