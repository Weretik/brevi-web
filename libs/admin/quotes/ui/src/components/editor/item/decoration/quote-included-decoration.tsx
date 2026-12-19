import {
  canIncludeDecoration,
  formatQuotePrice,
  includedNotes,
  includedPerUnit,
} from '@admin/quotes/model';
import {
  Box,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import type { QuoteIncludedDraft, QuoteItemDraft } from '@admin/quotes/model';

type Part = 'embroidery' | 'print';

const parts: readonly { part: Part; label: string }[] = [
  { part: 'embroidery', label: 'Вишивка' },
  { part: 'print', label: 'Шовкографія' },
];

const priceKey = (part: Part) => (part === 'embroidery' ? 'embroideryPrice' : 'printPrice');

/**
 * «У ціну виробу включено» (QTE-001 R-37): embroidery or print in the product price. The cost of one piece is added
 * to every price the client sees, and the PDF shows a contrast line with the price of one piece right under the
 * product name, for example «У ціну виробу включено вишивку: 85 грн/шт.». Nothing for an
 * embroidery or decoration row.
 */
export function QuoteIncludedDecoration({
  item,
  onChange,
}: {
  item: QuoteItemDraft;
  onChange: (patch: Partial<QuoteItemDraft>) => void;
}) {
  const included = item.included;
  if (!canIncludeDecoration(item.kind)) return null;
  const change = (patch: Partial<QuoteIncludedDraft>) =>
    onChange({ included: { ...included, ...patch } });
  const notes = includedNotes(included);
  const extra = includedPerUnit(included);
  return (
    <Box sx={{ px: 2, pt: 1.5 }} role="group" aria-label="У ціну виробу включено">
      <Typography variant="caption" color="text.secondary" component="p">
        У ціну виробу включено
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: { xs: 0.5, sm: 2 } }}>
        {parts.map(({ part, label }) => (
          <Stack key={part} direction="row" sx={{ gap: 1, alignItems: 'center' }}>
            <FormControlLabel
              label={label}
              control={
                <Checkbox
                  size="small"
                  checked={included[part]}
                  onChange={(event) => change({ [part]: event.target.checked })}
                />
              }
            />
            {included[part] && (
              <TextField
                size="small"
                label="Вартість на 1 виріб"
                value={included[priceKey(part)]}
                onChange={(event) => change({ [priceKey(part)]: event.target.value })}
                slotProps={{
                  htmlInput: { inputMode: 'decimal', maxLength: 14 },
                  input: { endAdornment: <InputAdornment position="end">грн</InputAdornment> },
                }}
                sx={{ width: 170 }}
              />
            )}
          </Stack>
        ))}
      </Stack>
      {notes.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Клієнт побачить під назвою виділений рядок {notes.map((note) => `«${note}»`).join(', ')}
          {extra > 0
            ? ` і ціни більші на ${formatQuotePrice(extra)} грн за виріб.`
            : '. Ціни не зміняться.'}
        </Typography>
      )}
    </Box>
  );
}
