import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { useDealQuotePicker } from './use-deal-quote-picker';

import type { DealProductChoice } from '@admin/deals/model';

interface Props {
  customerId: string;
  onClose: () => void;
  onPick: (products: DealProductChoice[]) => void;
}

/** «Додати з КП», mounted only while open: choose one КП of the client, tick its products; quantity and price stay empty. */
export function DealQuotePicker({ customerId, onClose, onPick }: Props) {
  const picker = useDealQuotePicker(customerId);
  const add = () => {
    onPick(picker.picked());
    onClose();
  };
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="deal-quote">
      <DialogTitle id="deal-quote">Товари з КП</DialogTitle>
      <DialogContent>
        <Stack sx={{ gap: 1.5, pt: 0.5 }}>
          <TextField
            select
            size="small"
            label="КП клієнта"
            value={picker.quoteId === null ? '' : String(picker.quoteId)}
            onChange={(event) => picker.choose(Number(event.target.value))}
          >
            {picker.quotes.map((quote) => (
              <MenuItem key={quote.id} value={String(quote.id)}>
                {quote.number} · {quote.internalName}
              </MenuItem>
            ))}
          </TextField>
          {picker.loading && <LinearProgress />}
          {picker.error && <Alert severity="error">{picker.error}</Alert>}
          {!picker.loading && !picker.error && picker.quotes.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              У цього клієнта немає збережених КП.
            </Typography>
          )}
          {picker.rows.map((row) => (
            <FormControlLabel
              key={row.id}
              control={
                <Checkbox
                  checked={picker.ticked.has(row.id)}
                  onChange={() => picker.toggle(row.id)}
                />
              }
              label={row.code ? `${row.name} · ${row.code}` : row.name}
            />
          ))}
          {picker.rows.length > 0 && (
            <Typography variant="caption" color="text.secondary">
              Кількість і ціну вкажіть у угоді: з КП вони не переносяться, КП не змінюється.
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Скасувати</Button>
        <Button variant="contained" disabled={picker.ticked.size === 0} onClick={add}>
          Додати вибрані ({picker.ticked.size})
        </Button>
      </DialogActions>
    </Dialog>
  );
}
