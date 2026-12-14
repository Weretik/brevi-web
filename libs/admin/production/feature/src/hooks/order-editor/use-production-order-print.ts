import { useState } from 'react';

import type { ProductionOrderPrintMode } from '@admin/production/ui';

/** The date as «2026-12-09» in the local time, for the overdue remark of the sheet. */
export const localDay = (at: Date) =>
  `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;

/**
 * «Роздрукувати»: the chosen mode opens the preview first; «Друкувати» there opens the browser print dialog. The
 * time stamp of the sheets is the moment the preview opened.
 */
export function useProductionOrderPrint() {
  const [state, setState] = useState<{ mode: ProductionOrderPrintMode; at: Date; open: boolean }>(
    () => ({ mode: 'plain', at: new Date(), open: false }),
  );

  return {
    open: state.open,
    mode: state.mode,
    printedAt: state.at,
    today: localDay(state.at),
    print: (mode: ProductionOrderPrintMode) => setState({ mode, at: new Date(), open: true }),
    /** The print sheets are already in the page while the preview is open. */
    confirm: () => window.print(),
    close: () => setState((current) => ({ ...current, open: false })),
  };
}
