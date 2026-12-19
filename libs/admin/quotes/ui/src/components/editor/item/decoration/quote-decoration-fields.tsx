import { parseQuotePrice, pieceMoney, quoteDecorationKindLabels } from '@admin/quotes/model';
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
 * «Вишивка або нанесення» as a row of its own (QTE-001 R-37): what it is and the price of one piece typed by the
 * manager. No quantity and no sum: the client sees the service and «… грн/шт.», and the row adds nothing to the КП.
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
    unitPrice: '',
  };
  const price = parseQuotePrice(decoration.unitPrice);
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
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {price !== null && price > 0
          ? `Клієнт побачить: ${pieceMoney(price)} грн/шт. Без кількості й суми, у підсумок КП не входить.`
          : 'Клієнт побачить лише ціну за 1 шт., без кількості й суми.'}
      </Typography>
    </Stack>
  );
}
