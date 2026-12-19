import { dealLineSum, formatDealMoney } from '@admin/deals/model';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import { Box, IconButton, Stack, TextField, Typography } from '@mui/material';

import type { DealFormLine } from '@admin/deals/model';

interface Props {
  line: DealFormLine;
  index: number;
  currency: string;
  disabled: boolean;
  onChange: (patch: Partial<DealFormLine>) => void;
  onRemove: () => void;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/**
 * One line of a deal (правка 24): a catalogue or КП product shows its name and code; a one-off
 * product has its name typed. Quantity and price are typed, the sum is quantity × price.
 */
export function DealLineRow({ line, index, currency, disabled, onChange, onRemove }: Props) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 1,
        alignItems: 'center',
        gridTemplateColumns: { xs: '1fr 1fr', sm: '3.9fr 0.9fr 1.1fr 1.2fr auto' },
      }}
    >
      {line.kind === 'catalog' ? (
        <Stack sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {index + 1}. {line.title}
          </Typography>
          {line.sku && (
            <Typography variant="caption" color="text.secondary">
              Код {line.sku}
            </Typography>
          )}
        </Stack>
      ) : (
        <TextField
          size="small"
          label={`Разовий товар ${index + 1}`}
          value={line.title}
          disabled={disabled}
          sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(event) => onChange({ title: event.target.value })}
        />
      )}
      <TextField
        size="small"
        label="К-сть"
        required
        value={line.quantity}
        disabled={disabled}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        onChange={(event) => onChange({ quantity: event.target.value })}
      />
      <TextField
        size="small"
        label="Ціна за од."
        required
        value={line.price}
        disabled={disabled}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        onChange={(event) => onChange({ price: event.target.value })}
      />
      <Typography variant="body2" sx={{ ...mono, textAlign: 'right' }}>
        {formatDealMoney(dealLineSum(line), currency)}
      </Typography>
      <IconButton aria-label={`Видалити рядок ${index + 1}`} disabled={disabled} onClick={onRemove}>
        <DeleteOutlinedIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
