import { formatDay } from '@admin/production/model';
import { ProductionItemDescription } from '@admin/production/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { ItemFabricSection } from '@admin/warehouse/feature';
import { Box, Tab, Tabs } from '@mui/material';

import { ProductionItemFilesTab } from './production-item-files-tab';
import { ProductionItemNav } from './production-item-nav';
import { ProductionItemStagesTab } from './production-item-stages-tab';
import { ProductionItemWorkSection } from '../../work/production-item-work-section';

import type { ProductionItemTab } from '../../../hooks/order-items/use-production-item-panel';
import type {
  ProductionFileKind,
  ProductionItem,
  ProductionOrder,
  ProductionOrderFile,
  ProductionStage,
} from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  tab: ProductionItemTab;
  busy: boolean;
  onTab: (tab: ProductionItemTab) => void;
  /** Opens the previous or next item without closing the panel. */
  onMove: (item: ProductionItem) => void;
  onClose: () => void;
  onEdit?: () => void;
  /** Asks «Відмітити етап?» for a chip of «Стадії». */
  onAskStage: (stage: ProductionStage) => void;
  onShip: () => void;
  onCancelShipment: (shipmentId: number) => void;
  onUpload: (kind: ProductionFileKind, file: File) => void;
  onUploadOrder: (kind: ProductionFileKind, file: File) => void;
  onDeleteFile: (file: ProductionOrderFile) => void;
  onMessage: (message: string) => void;
}

/**
 * The side panel of one item, 960 px wide: «Опис» (the task as the print form), «Робота» (who sewed and cut;
 * only for those who see the sewing rate),
 * «Тканина», «Файли» and «Стадії» (stages and shipments). The arrows move to the neighbouring item.
 */
export function ProductionItemPanel({
  order,
  item,
  tab,
  busy,
  onTab,
  onMove,
  onClose,
  onEdit,
  onAskStage,
  onShip,
  onCancelShipment,
  onUpload,
  onUploadOrder,
  onDeleteFile,
  onMessage,
}: Props) {
  const seesWork = order.permissions.seesSewingRate;
  const shownTab = tab === 'work' && !seesWork ? 'description' : tab;
  const files = order.files.filter((file) => file.itemId === item.id);
  const fabric = [item.fabricCode, [item.mainColor, ...item.additionalColors].join(' + ')]
    .filter(Boolean)
    .join(' · ');

  return (
    <ReferenceEditorDrawer
      titleId="production-item-panel-title"
      title={`${item.position}. ${item.modelName}`}
      description={`${item.quantity} шт. · готово до ${formatDay(item.dueDate)}${fabric ? ` · ${fabric}` : ''}`}
      formId="production-item-panel"
      paperWidth={960}
      readOnly
      saving={false}
      editLabel={onEdit ? 'Редагувати позицію' : null}
      readActions={<ProductionItemNav order={order} item={item} onMove={onMove} />}
      onClose={onClose}
      onEdit={() => onEdit?.()}
      onSubmit={onClose}
    >
      <Tabs
        value={shownTab}
        aria-label="Розділи позиції"
        onChange={(_event, value: ProductionItemTab) => onTab(value)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mt: -2, mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab
          value="description"
          label="Опис"
          id={`item-tab-description`}
          aria-controls="item-tabpanel"
        />
        {seesWork && (
          <Tab value="work" label="Робота" id={`item-tab-work`} aria-controls="item-tabpanel" />
        )}
        <Tab value="fabric" label="Тканина" id={`item-tab-fabric`} aria-controls="item-tabpanel" />
        <Tab
          value="files"
          label={files.length ? `Файли ${files.length}` : 'Файли'}
          id="item-tab-files"
          aria-controls="item-tabpanel"
        />
        <Tab value="stages" label="Стадії" id={`item-tab-stages`} aria-controls="item-tabpanel" />
      </Tabs>
      <Box id="item-tabpanel" role="tabpanel" aria-labelledby={`item-tab-${shownTab}`}>
        {(tab === 'description' || (tab === 'work' && !seesWork)) && (
          <ProductionItemDescription order={order} item={item} files={files} />
        )}
        {tab === 'work' && seesWork && (
          <ProductionItemWorkSection order={order} item={item} onMessage={onMessage} />
        )}
        {tab === 'fabric' && (
          <ItemFabricSection
            orderId={order.id}
            itemId={item.id}
            scope="orders"
            onMessage={onMessage}
          />
        )}
        {tab === 'files' && (
          <ProductionItemFilesTab
            order={order}
            item={item}
            busy={busy}
            onUpload={onUpload}
            onUploadOrder={onUploadOrder}
            onDelete={onDeleteFile}
          />
        )}
        {tab === 'stages' && (
          <ProductionItemStagesTab
            order={order}
            item={item}
            busy={busy}
            onAskStage={onAskStage}
            onShip={onShip}
            onCancelShipment={onCancelShipment}
          />
        )}
      </Box>
    </ReferenceEditorDrawer>
  );
}
