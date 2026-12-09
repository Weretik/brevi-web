import { ProductionOrderPrint } from '@admin/production/ui';

import type { useProductionOrderPrint } from '../../../../hooks/order-editor/use-production-order-print';
import type { PassportPagesSource, ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  printing: ReturnType<typeof useProductionOrderPrint>;
  passportPages: PassportPagesSource;
}

/** The print sheets exist in the page only while the print dialog is open. */
export function ProductionOrderPrintSheets({ order, printing, passportPages }: Props) {
  if (!printing.active) return null;
  return (
    <ProductionOrderPrint
      order={order}
      mode={printing.mode}
      passportPages={passportPages}
      printedAt={printing.printedAt}
      today={printing.today}
    />
  );
}
