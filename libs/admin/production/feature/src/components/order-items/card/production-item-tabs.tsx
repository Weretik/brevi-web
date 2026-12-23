import {
  ProductionItemDescription,
  ProductionItemSection,
  ProductionItemShipments,
} from '@admin/production/ui';
import { ItemFabricSection } from '@admin/warehouse/feature';
import { Box, Tab, Tabs } from '@mui/material';

import { ProductionItemFilesTab } from './production-item-files-tab';
import { ProductionItemWorkSection } from '../../work/production-item-work-section';

import type { useProductionOrderFiles } from '../../../hooks/files/use-production-order-files';
import type { ProductionItemTab } from '../../../hooks/order-items/use-production-item-address';
import type { useProductionItemTracking } from '../../../hooks/tracking/use-production-item-tracking';
import type { ProductionItem, ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  tab: ProductionItemTab;
  tracking: ReturnType<typeof useProductionItemTracking>;
  files: ReturnType<typeof useProductionOrderFiles>;
  onTab: (tab: ProductionItemTab) => void;
  onShip: () => void;
  onMessage: (message: string, error?: boolean) => void;
}

/**
 * The tabs of an item: «Опис» (the task as the print form), «Робота» (who sewed and cut; only for those who see
 * the sewing rate), «Тканина», «Файли» of the item and «Відвантаження».
 */
export function ProductionItemTabs({
  order,
  item,
  tab,
  tracking,
  files,
  onTab,
  onShip,
  onMessage,
}: Props) {
  const { seesSewingRate: seesWork, canTrack } = order.permissions;
  const shown = tab === 'work' && !seesWork ? 'description' : tab;
  const own = order.files.filter((file) => file.itemId === item.id);
  const busy = tracking.busy || files.busy;
  const tabs: { value: ProductionItemTab; label: string }[] = [
    { value: 'description', label: 'Опис' },
    ...(seesWork ? [{ value: 'work' as const, label: 'Робота' }] : []),
    { value: 'fabric', label: 'Тканина' },
    { value: 'files', label: own.length ? `Файли ${own.length}` : 'Файли' },
    { value: 'shipments', label: 'Відвантаження' },
  ];
  return (
    <>
      <Tabs
        value={shown}
        aria-label="Розділи позиції"
        onChange={(_event, value: ProductionItemTab) => onTab(value)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        {tabs.map(({ value, label }) => (
          <Tab
            key={value}
            value={value}
            label={label}
            id={`item-tab-${value}`}
            aria-controls="item-tabpanel"
          />
        ))}
      </Tabs>
      <Box id="item-tabpanel" role="tabpanel" aria-labelledby={`item-tab-${shown}`}>
        {shown === 'description' && (
          <ProductionItemDescription order={order} item={item} files={own} />
        )}
        {shown === 'work' && (
          <ProductionItemWorkSection order={order} item={item} onMessage={onMessage} />
        )}
        {shown === 'fabric' && (
          <ItemFabricSection
            orderId={order.id}
            itemId={item.id}
            scope="orders"
            onMessage={onMessage}
          />
        )}
        {shown === 'files' && (
          <ProductionItemFilesTab
            order={order}
            item={item}
            busy={busy}
            onUpload={(kind, file) => void files.add(item.id, kind, file)}
            onDelete={files.requestDelete}
          />
        )}
        {shown === 'shipments' && (
          <ProductionItemSection title="Відвантаження">
            <ProductionItemShipments
              item={item}
              busy={busy}
              onShip={canTrack ? onShip : undefined}
              onCancel={canTrack ? tracking.requestCancel : undefined}
            />
          </ProductionItemSection>
        )}
      </Box>
    </>
  );
}
