import { useLocation, useSearchParams } from 'react-router-dom';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

/** Tabs of the item card. */
export type ProductionItemTab = 'description' | 'work' | 'fabric' | 'files' | 'shipments';

const productionItemTabs: readonly ProductionItemTab[] = [
  'description',
  'work',
  'fabric',
  'files',
  'shipments',
];

function readTab(value: string | null): ProductionItemTab {
  // «Стадії» of the old side panel held the shipments; the stages are above the tabs now.
  if (value === 'stages') return 'shipments';
  return productionItemTabs.find((tab) => tab === value) ?? 'description';
}

/**
 * The item shown under the table and its tab, kept in the address (`?item=3&tab=fabric`) so a link opens the same
 * item; the first item without `?item=`. Switching replaces the history entry: «Назад» leaves the task.
 */
export function useProductionItemAddress(order: ProductionOrder | null) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const itemId = Number(params.get('item'));
  const item = order?.items.find((x) => x.id === itemId) ?? order?.items[0] ?? null;
  const tab = readTab(params.get('tab'));

  function open(next: ProductionItem, nextTab: ProductionItemTab = tab) {
    setParams(
      (current) => {
        const copy = new URLSearchParams(current);
        copy.set('item', String(next.id));
        if (nextTab === 'description') copy.delete('tab');
        else copy.set('tab', nextTab);
        return copy;
      },
      { replace: true, state },
    );
  }

  return { item, tab, open };
}
