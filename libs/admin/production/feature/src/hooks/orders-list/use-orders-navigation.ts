import { useLocation, useNavigate } from 'react-router-dom';

import type { ProductionOrdersSelectionState } from './use-production-orders';

interface ListEntry {
  selection?: ProductionOrdersSelectionState;
}

/**
 * Opens the page of an order from the list. The chosen filters are saved in the history entry of the list first, so
 * «Назад» brings the person back to the same rows.
 */
export function useOrdersNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const entry = location.state as ListEntry | null;
  return {
    selection: entry?.selection,
    openOrder: async (id: number, selection: ProductionOrdersSelectionState) => {
      // Awaited: the router drops a navigation that another one starts over.
      await navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: { selection } satisfies ListEntry,
      });
      await navigate(`/production/orders/${id}`, { state: { fromList: true } });
    },
  };
}
