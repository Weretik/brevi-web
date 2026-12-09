import { useEffect, useState } from 'react';

import type { ProductionOrderPrintMode } from '@admin/production/ui';

/** The date as «2026-12-09» in the local time, for the overdue remark of the sheet. */
export const localDay = (at: Date) =>
  `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;

/**
 * «Роздрукувати»: the chosen mode is rendered into the print sheets first, then the browser print dialog opens.
 * The time stamp of the sheets is the moment of the click.
 */
export function useProductionOrderPrint() {
  const [state, setState] = useState<{
    mode: ProductionOrderPrintMode;
    at: Date;
    pending: boolean;
  }>(() => ({ mode: 'plain', at: new Date(), pending: false }));

  useEffect(() => {
    if (!state.pending) return;
    setState((current) => ({ ...current, pending: false }));
    window.print();
  }, [state.pending]);

  return {
    mode: state.mode,
    printedAt: state.at,
    today: localDay(state.at),
    print: (mode: ProductionOrderPrintMode) => setState({ mode, at: new Date(), pending: true }),
  };
}
