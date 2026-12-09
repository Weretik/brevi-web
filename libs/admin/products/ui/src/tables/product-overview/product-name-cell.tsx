import { Box, Typography } from '@mui/material';

import type { ProductOverview } from '@admin/products/model';

/**
 * The model or product name; a switched-off one is muted. A sewing model without a PDF passport carries a small
 * «Без паспорта» mark; a model with one carries nothing (problems-only rule, CAT-020 R-08).
 */
export function ProductNameCell({ product, name }: { product: ProductOverview; name: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <Box
        component="span"
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          color: product.isActive ? undefined : 'text.secondary',
        }}
      >
        {name}
      </Box>
      {!product.hasPassport && (
        <Typography
          component="span"
          variant="caption"
          sx={{
            flexShrink: 0,
            px: 0.75,
            borderRadius: 999,
            bgcolor: 'warning.light',
            color: 'warning.main',
            fontWeight: 600,
            lineHeight: '20px',
          }}
        >
          Без паспорта
        </Typography>
      )}
    </Box>
  );
}
