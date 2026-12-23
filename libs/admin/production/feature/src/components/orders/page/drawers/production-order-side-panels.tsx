import { ProductionOrderHeaderDrawer } from './production-order-header-drawer';
import { ProductionOrderHistoryDrawer } from './production-order-history-drawer';

import type { useProductionOrderEditor } from '../../../../hooks/order-editor/use-production-order-editor';
import type { ProductionOrder, ProductionOrderChange } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  editor: ReturnType<typeof useProductionOrderEditor>;
  history: {
    open: boolean;
    changes: readonly ProductionOrderChange[];
    loading: boolean;
    error: string | null;
    onClose: () => void;
  };
}

/** The side panels of the whole order: «Редагувати» of its header and «Історія змін». */
export function ProductionOrderSidePanels({ order, editor, history }: Props) {
  const { open, ...changes } = history;
  return (
    <>
      {open && <ProductionOrderHistoryDrawer number={order.number} {...changes} />}
      {editor.editing?.kind === 'header' && (
        <ProductionOrderHeaderDrawer
          number={order.number}
          values={editor.editing.values}
          errors={editor.headerErrors}
          message={editor.message}
          notice={editor.notice}
          saving={editor.saving}
          onChange={editor.changeHeader}
          onClose={editor.close}
          onSubmit={() => void editor.save()}
        />
      )}
    </>
  );
}
