import { dealLineSum, emptyDealLine, formatDealMoney } from '@admin/deals/model';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import { Alert, Box, Button, IconButton, Stack, TextField, Typography } from '@mui/material';

import type { DealFormLine } from '@admin/deals/model';

interface Props {
  lines: DealFormLine[];
  currency: string;
  error?: string;
  disabled: boolean;
  onChange: (lines: DealFormLine[]) => void;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** Lines of a deal: what, code, how many and the price; each sum is quantity × price (DEAL-002 D3). */
export function DealLinesEditor({ lines, currency, error, disabled, onChange }: Props) {
  const set = (key: string, patch: Partial<DealFormLine>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  return (
    <Stack sx={{ gap: 1.5 }}>
      {error && <Alert severity="error">{error}</Alert>}
      {lines.map((line, index) => (
        <Box
          key={line.key}
          sx={{
            display: 'grid',
            gap: 1,
            alignItems: 'center',
            gridTemplateColumns: { xs: '1fr 1fr', sm: '3fr 1.2fr 0.9fr 1.1fr 1.2fr auto' },
          }}
        >
          <TextField
            size="small"
            label={`Товар ${index + 1}`}
            value={line.title}
            disabled={disabled}
            sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
            slotProps={{ htmlInput: { maxLength: 500 } }}
            onChange={(event) => set(line.key, { title: event.target.value })}
          />
          <TextField
            size="small"
            label="Код"
            value={line.sku}
            disabled={disabled}
            slotProps={{ htmlInput: { maxLength: 100 } }}
            onChange={(event) => set(line.key, { sku: event.target.value })}
          />
          <TextField
            size="small"
            label="К-сть"
            value={line.quantity}
            disabled={disabled}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => set(line.key, { quantity: event.target.value })}
          />
          <TextField
            size="small"
            label="Ціна"
            value={line.price}
            disabled={disabled}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => set(line.key, { price: event.target.value })}
          />
          <Typography variant="body2" sx={{ ...mono, textAlign: 'right' }}>
            {formatDealMoney(dealLineSum(line), currency)}
          </Typography>
          <IconButton
            aria-label={`Видалити рядок ${index + 1}`}
            disabled={disabled}
            onClick={() => onChange(lines.filter((item) => item.key !== line.key))}
          >
            <DeleteOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}
      <Box>
        <Button
          startIcon={<AddIcon />}
          disabled={disabled}
          onClick={() => onChange([...lines, emptyDealLine()])}
        >
          Додати товар
        </Button>
      </Box>
    </Stack>
  );
}
