import { ProductionColorField } from '@admin/production/ui';
import { Alert, Box, MenuItem, TextField } from '@mui/material';

import type {
  CreateOrderLine,
  ProductionItemErrors,
  ProductionQuoteDraftItem,
  ProductionQuoteDraftOption,
} from '@admin/production/model';

interface Props {
  id: string;
  item: ProductionQuoteDraftItem;
  line: CreateOrderLine;
  errors: (ProductionItemErrors & { optionId?: string }) | undefined;
  colors: readonly string[];
  disabled: boolean;
  onChange: (line: CreateOrderLine) => void;
}

const optionLabel = (option: ProductionQuoteDraftOption) =>
  [option.title, option.fabricCode, option.fabricName].filter(Boolean).join(' · ');

/** The one-row summary of a КП item: fabric, quantity, due date and the main colour. */
export function ProductionOrderCreateSummary({
  id,
  item,
  line,
  errors,
  colors,
  disabled,
  onChange,
}: Props) {
  const setValue = (patch: Partial<CreateOrderLine['values']>) =>
    onChange({ ...line, values: { ...line.values, ...patch } });
  return (
    <>
      {item.options.length === 0 && (
        <Alert severity="warning">
          У КП немає тканини для цієї позиції. Додайте її в КП або зніміть позицію.
        </Alert>
      )}
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1.2fr 1.5fr' },
        }}
      >
        <TextField
          id={`${id}-option`}
          select
          label="Тканина"
          required
          disabled={disabled || item.options.length === 0}
          value={line.optionId ?? ''}
          error={Boolean(errors?.optionId)}
          helperText={errors?.optionId}
          onChange={(event) => onChange({ ...line, optionId: Number(event.target.value) || null })}
        >
          {item.options.map((option) => (
            <MenuItem key={option.optionId} value={option.optionId}>
              {optionLabel(option)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          id={`${id}-quantity`}
          label="Кількість, шт."
          required
          disabled={disabled}
          value={line.values.quantity}
          error={Boolean(errors?.quantity)}
          helperText={errors?.quantity}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          onChange={(event) => setValue({ quantity: event.target.value })}
        />
        <TextField
          id={`${id}-due`}
          label="Готово до"
          type="date"
          required
          disabled={disabled}
          value={line.values.dueDate}
          error={Boolean(errors?.dueDate)}
          helperText={errors?.dueDate}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => setValue({ dueDate: event.target.value })}
        />
        <ProductionColorField
          id={`${id}-color`}
          label="Основний колір"
          required
          disabled={disabled}
          colors={colors}
          value={line.values.mainColor}
          error={errors?.mainColor}
          helperText="З довідника «Кольори»."
          onChange={(mainColor) => setValue({ mainColor })}
        />
      </Box>
    </>
  );
}
