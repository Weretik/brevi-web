import { ProductionColorField } from '@admin/production/ui';
import { Box, Button, Paper, TextField, Typography } from '@mui/material';

import type { BulkValues } from '@admin/production/model';

interface Props {
  bulk: BulkValues;
  colors: readonly string[];
  disabled: boolean;
  onChange: (bulk: BulkValues) => void;
  onApply: () => void;
}

/** «Для всіх позицій»: one due date and colour for every item; what was typed by hand stays. */
export function ProductionOrderCreateBulk({ bulk, colors, disabled, onChange, onApply }: Props) {
  return (
    <Paper variant="outlined" role="group" aria-label="Для всіх позицій" sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Для всіх позицій
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1.5fr auto' },
        }}
      >
        <TextField
          id="bulk-due"
          label="Готово до"
          type="date"
          disabled={disabled}
          value={bulk.dueDate}
          helperText="Позиції, де дату змінили вручну, не чіпаємо."
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => onChange({ ...bulk, dueDate: event.target.value })}
        />
        <ProductionColorField
          id="bulk-color"
          label="Основний колір"
          disabled={disabled}
          colors={colors}
          value={bulk.mainColor}
          helperText="З довідника «Кольори»."
          onChange={(mainColor) => onChange({ ...bulk, mainColor })}
        />
        <Button variant="outlined" disabled={disabled} sx={{ height: 56 }} onClick={onApply}>
          Застосувати до всіх
        </Button>
      </Box>
    </Paper>
  );
}
