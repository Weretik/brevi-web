import { formatQuotePrice, quoteTierLabels, quoteTiers } from '@admin/quotes/model';
import { Alert, Box, Typography } from '@mui/material';

import type { QuoteCustomSewingVariantPrice } from '@admin/quotes/model';

const minutesFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });

/** The preview of one variant: three prices or the reasons there are none, then time, labour and cost (R-36). */
export function QuoteCustomVariantPrice({ price }: { price: QuoteCustomSewingVariantPrice }) {
  return (
    <Box sx={{ mt: 1.5 }}>
      {price.prices ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
          {quoteTiers.map((tier) => (
            <Box key={tier}>
              <Typography variant="caption" color="text.secondary">
                {quoteTierLabels[tier]}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {formatQuotePrice(price.prices?.[tier] ?? null)}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : (
        <Alert severity="warning">
          {price.problems.join('; ') || 'Не вдалося порахувати ціну.'}
        </Alert>
      )}
      {price.minutes !== null && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Час {minutesFormat.format(price.minutes)} хв
          {price.laborCost !== null && ` · трудовитрати ${formatQuotePrice(price.laborCost)}`}
          {price.fullCost !== null && ` · собівартість ${formatQuotePrice(price.fullCost)}`}
        </Typography>
      )}
    </Box>
  );
}
