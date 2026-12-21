import { useState } from 'react';

import type { ProductionOrderPrintMode } from '@admin/production/ui';

interface PrintState {
  mode: ProductionOrderPrintMode;
  at: Date;
  open: boolean;
  /** One item to print; null prints the whole order. */
  itemId: number | null;
}

/**
 * «Роздрукувати»: the menu picks the whole order or one model and the passport; the preview opens with that choice and
 * can still change it. «Друкувати» opens the browser print dialog.
 */
export function useProductionOrderPrint() {
  const [state, setState] = useState<PrintState>(() => ({
    mode: 'plain',
    at: new Date(),
    open: false,
    itemId: null,
  }));

  return {
    open: state.open,
    mode: state.mode,
    printedAt: state.at,
    itemId: state.itemId,
    print: (mode: ProductionOrderPrintMode, itemId: number | null = null) =>
      setState({ mode, at: new Date(), open: true, itemId }),
    chooseItem: (itemId: number | null) => setState((current) => ({ ...current, itemId })),
    chooseMode: (mode: ProductionOrderPrintMode) => setState((current) => ({ ...current, mode })),
    /** The print sheets are already in the page while the preview is open. */
    confirm: () => window.print(),
    close: () => setState((current) => ({ ...current, open: false })),
  };
}
