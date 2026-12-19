import { missingPassportText, passportCaption } from '@admin/production/model';
import { Box, GlobalStyles } from '@mui/material';
import { Fragment } from 'react';
import { createPortal } from 'react-dom';

import { ProductionOrderSheet } from './production-order-sheet';
import { SheetPassportPages } from './sheet-passport-pages';

import type { PassportPagesSource, ProductionOrder } from '@admin/production/model';

/** «Друк завдання» or «Друк завдання + паспорт моделі». */
export type ProductionOrderPrintMode = 'plain' | 'passport';

interface Props {
  order: ProductionOrder;
  mode: ProductionOrderPrintMode;
  passportPages: PassportPagesSource;
  printedAt: Date;
  /** One item to print, or every item of the order when absent. */
  itemId?: number | null;
}

/** The root is a direct child of `body`, so the print can hide everything else (the admin shell) without layout gaps. */
const printStyles = {
  '@media print': {
    'body > *:not(.production-order-print)': { display: 'none !important' },
    '@page': { size: 'A4', margin: '12mm' },
  },
} as const;

/**
 * The sheets in print order: one A4 sheet per item (or only the chosen item), each on a new page; in the `passport`
 * mode the passport pages of an item follow its sheet from a new page, or the sheet names the model that has none
 * and still prints. The preview shows the same pages.
 */
export function ProductionOrderPrintPages({
  order,
  mode,
  passportPages,
  printedAt,
  itemId = null,
}: Props) {
  const items = itemId === null ? order.items : order.items.filter((item) => item.id === itemId);
  return (
    <>
      {items.map((item) => {
        const passport = mode === 'passport' ? passportPages(item) : null;
        const line =
          mode !== 'passport'
            ? null
            : passport
              ? passportCaption(passport)
              : missingPassportText(item);
        return (
          <Fragment key={item.id}>
            <ProductionOrderSheet
              order={order}
              item={item}
              printedAt={printedAt}
              passportLine={line}
            />
            {passport && <SheetPassportPages pages={passport.pages} />}
          </Fragment>
        );
      })}
    </>
  );
}

/** The order on paper for the workshop: hidden on screen, the only thing printed. */
export function ProductionOrderPrint(props: Props) {
  return createPortal(
    <>
      <GlobalStyles styles={printStyles} />
      <Box
        className="production-order-print"
        sx={{ display: 'none', '@media print': { display: 'block' } }}
      >
        <ProductionOrderPrintPages {...props} />
      </Box>
    </>,
    document.body,
  );
}
