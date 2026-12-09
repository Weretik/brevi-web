import { Box, Paper, TextField } from '@mui/material';

import type { CreateOrderFormValues, ProductionOrderHeaderErrors } from '@admin/production/model';

interface Props {
  values: CreateOrderFormValues;
  errors: ProductionOrderHeaderErrors;
  disabled: boolean;
  onChange: (values: CreateOrderFormValues) => void;
}

/** Client, date and a comment of the new order, in one row. */
export function ProductionOrderCreateHeader({ values, errors, disabled, onChange }: Props) {
  const header = values.header;
  const setHeader = (next: Partial<typeof header>) =>
    onChange({ ...values, header: { ...header, ...next } });
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'start',
          gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 3fr' },
        }}
      >
        <TextField
          label="Клієнт"
          required
          value={header.clientName}
          error={Boolean(errors.clientName)}
          helperText={errors.clientName}
          disabled={disabled}
          onChange={(event) => setHeader({ clientName: event.target.value })}
        />
        <TextField
          label="Дата створення"
          type="date"
          required
          value={header.orderDate}
          error={Boolean(errors.orderDate)}
          helperText={errors.orderDate}
          disabled={disabled}
          slotProps={{ inputLabel: { shrink: true } }}
          onChange={(event) => setHeader({ orderDate: event.target.value })}
        />
        <TextField
          label="Коментар"
          value={header.comment}
          disabled={disabled}
          onChange={(event) => setHeader({ comment: event.target.value })}
        />
      </Box>
    </Paper>
  );
}
