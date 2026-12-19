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
 * «Роздрукувати»: the chosen mode opens the preview first, with the whole order; there the manager may pick one
 * model and switch the passport on or off. «Друкувати» opens the browser print dialog.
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
    print: (mode: ProductionOrderPrintMode) =>
      setState({ mode, at: new Date(), open: true, itemId: null }),
    chooseItem: (itemId: number | null) => setState((current) => ({ ...current, itemId })),
    chooseMode: (mode: ProductionOrderPrintMode) => setState((current) => ({ ...current, mode })),
    /** The print sheets are already in the page while the preview is open. */
    confirm: () => window.print(),
    close: () => setState((current) => ({ ...current, open: false })),
  };
}
