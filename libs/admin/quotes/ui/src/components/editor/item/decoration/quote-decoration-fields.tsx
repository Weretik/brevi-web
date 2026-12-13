import { decorationTotal, formatQuotePrice, quoteDecorationKindLabels } from '@admin/quotes/model';
import {
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

import type { QuoteDecorationKind, QuoteItemDraft } from '@admin/quotes/model';

const kinds: readonly QuoteDecorationKind[] = ['Embroidery', 'Print'];

/**
 * «Вишивка або нанесення» as a row of its own (QTE-001 R-36): what it is, the price of one piece typed by the
 * manager and the quantity; the client sees the sum.
 */
export function QuoteDecorationFields({
  item,
  onChange,
}: {
  item: QuoteItemDraft;
  onChange: (patch: Partial<QuoteItemDraft>) => void;
}) {
  const decoration = item.decoration ?? {
    kind: 'Embroidery' as const,
    quantity: '',
    unitPrice: '',
  };
  const total = decorationTotal(decoration);
  const change = (patch: Partial<typeof decoration>) => {
    const next = { ...decoration, ...patch };
    onChange({ decoration: next, name: quoteDecorationKindLabels[next.kind] });
  };
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ gap: 1.5, alignItems: { sm: 'center' }, px: 2, pt: 0.5, flexWrap: 'wrap' }}
    >
      <ToggleButtonGroup
        exclusive
        size="small"
        value={decoration.kind}
        onChange={(_, kind: QuoteDecorationKind | null) => kind && change({ kind })}
        aria-label="Що саме"
      >
        {kinds.map((kind) => (
          <ToggleButton key={kind} value={kind}>
            {quoteDecorationKindLabels[kind]}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <TextField
        size="small"
        required
        label="Ціна за 1 шт."
        value={decoration.unitPrice}
        onChange={(event) => change({ unitPrice: event.target.value })}
        slotProps={{
          htmlInput: { inputMode: 'decimal', maxLength: 14 },
          input: { endAdornment: <InputAdornment position="end">грн</InputAdornment> },
        }}
        sx={{ width: { sm: 160 } }}
      />
      <TextField
        size="small"
        required
        label="Кількість"
        value={decoration.quantity}
        onChange={(event) => change({ quantity: event.target.value })}
        slotProps={{
          htmlInput: { inputMode: 'numeric', maxLength: 9 },
          input: { endAdornment: <InputAdornment position="end">шт.</InputAdornment> },
        }}
        sx={{ width: { sm: 140 } }}
      />
      <Typography sx={{ fontWeight: 700 }} aria-live="polite">
        Сума: {total === null ? '—' : `${formatQuotePrice(total)} грн`}
      </Typography>
    </Stack>
  );
}
