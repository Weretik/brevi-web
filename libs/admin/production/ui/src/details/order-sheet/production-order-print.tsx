import { Box, GlobalStyles } from '@mui/material';
import { Fragment } from 'react';
import { createPortal } from 'react-dom';

import { ProductionOrderSheet } from './production-order-sheet';
import { SheetPassportPages } from './sheet-passport-pages';

import type { PassportPagesSource, ProductionOrder } from '@admin/production/model';

export type ProductionOrderPrintMode = 'plain' | 'passport';

interface Props {
  order: ProductionOrder;
  mode: ProductionOrderPrintMode;
  passportPages: PassportPagesSource;
  printedAt: Date;
  today: string;
}

/** The root is a direct child of `body`, so the print can hide everything else (the admin shell) without layout gaps. */
const printStyles = {
  '@media print': {
    'body > *:not(.production-order-print)': { display: 'none !important' },
    '@page': { size: 'A4', margin: '12mm' },
  },
} as const;

/**
 * The order on paper for the workshop: hidden on screen, the only thing printed. One A4 sheet per item, each on
 * a new page; in the `passport` mode the passport pages of an item (when its model has them) follow its sheet.
 */
export function ProductionOrderPrint({ order, mode, passportPages, printedAt, today }: Props) {
  return createPortal(
    <>
      <GlobalStyles styles={printStyles} />
      <Box
        className="production-order-print"
        sx={{ display: 'none', '@media print': { display: 'block' } }}
      >
        {order.items.map((item) => {
          const pages = mode === 'passport' ? passportPages(item) : null;
          return (
            <Fragment key={item.id}>
              <ProductionOrderSheet
                order={order}
                item={item}
                printedAt={printedAt}
                today={today}
                withPassport={Boolean(pages?.length)}
              />
              {pages && <SheetPassportPages pages={pages} />}
            </Fragment>
          );
        })}
      </Box>
    </>,
    document.body,
  );
}
