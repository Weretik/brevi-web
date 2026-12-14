import { ReferenceFormSection } from '@admin/references/ui';
import { formatMeters, itemPairKey, returnablePairs } from '@admin/warehouse/model';
import { MenuItem, Stack, TextField } from '@mui/material';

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

/** «Повернення на склад»: which pair, how many metres, the real day it came back. */
export function ItemReturnForm({ values, errors, pairs, disabled, onChange }: Props) {
  const set = (patch: Partial<ItemReturnFormValues>) => onChange({ ...values, ...patch });
  return (
    <Stack sx={{ gap: 2 }}>
      <ReferenceFormSection title="Тканина">
        <TextField
          select
          label="Тканина й колір"
          required
          value={values.pairKey}
          error={Boolean(errors.pairKey)}
          helperText={errors.pairKey ?? 'Лише те, що видано на цю позицію.'}
          disabled={disabled}
          onChange={(event) => set({ pairKey: event.target.value })}
        >
          {returnablePairs(pairs).map((pair) => (
            <MenuItem key={itemPairKey(pair)} value={itemPairKey(pair)}>
              {pair.fabricCode} · {pair.color} — у позиції {formatMeters(pair.consumed)}
            </MenuItem>
          ))}
        </TextField>
      </ReferenceFormSection>
      <ReferenceFormSection title="Повернення">
        <TextField
          label="Метри"
          required
          value={values.meters}
          error={Boolean(errors.meters)}
          helperText={errors.meters ?? 'До двох знаків після коми.'}
          disabled={disabled}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          onChange={(event) => set({ meters: event.target.value })}
        />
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
