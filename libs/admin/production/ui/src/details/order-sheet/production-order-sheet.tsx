import {
  formatSheetDay,
  formatSheetFabric,
  formatSheetQuantity,
  formatSheetQuote,
  formatSheetRate,
  NOT_SET,
  formatSheetTimestamp,
  formatTaskNumber,
  sheetRemarks,
} from '@admin/production/model';
import { Box } from '@mui/material';

import { SheetComposition } from './sheet-composition';
import { sheetSx } from './sheet-styles';
import { SheetApplications, SheetFabric, SheetPairs, SheetText } from './sheet-tables';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  /** The time on the sheet while the task is not created yet (the preview before «Відправити в цех»). */
  printedAt: Date;
  /** «Паспорт моделі: … · 1 стор.» before its pages, or why the model has none; absent in the plain print. */
  passportLine?: string | null;
  /** Replaces «Ц-00071» while the task has no number yet (the preview before «Відправити в цех»). */
  taskNumber?: string;
}

/** «Відмітка часу»: the moment the task was created (not printed); the given time while it does not exist yet. */
function createdAt(order: ProductionOrder, fallback: Date) {
  const at = order.createdAt ? new Date(order.createdAt) : null;
  return formatSheetTimestamp(at && !Number.isNaN(at.getTime()) ? at : fallback);
}

const Field = ({ label, value }: { label: string; value: string }) => (
  <div>
    <b>{label}:</b> {value}
  </div>
);

/**
 * One item of an order as the paper form «ЗАВДАННЯ НА ВИРОБНИЦТВО» laid out like the old «Цех» sample Ц-00083 (one
 * A4 sheet): the КП in the middle, the task number and its creation time, the order date, the responsible and the
 * term; the model, the fabric with its colours, the composition table, the logo, the technical changes, extra
 * information and sizes. The print uses it item by item; the preview before sending uses the same component.
 */
export function ProductionOrderSheet({
  order,
  item,
  printedAt,
  passportLine = null,
  taskNumber,
}: Props) {
  const { description } = item;
  return (
    <Box component="section" className="po-sheet" sx={sheetSx}>
      <div className="po-quote">{formatSheetQuote(order.quoteNumber)}</div>
      <div className="po-row">
        <Field label="Номер завдання" value={taskNumber ?? formatTaskNumber(order.number)} />
        <Field label="Відмітка часу" value={createdAt(order, printedAt)} />
      </div>
      <h2>ЗАВДАННЯ НА ВИРОБНИЦТВО</h2>
      <div className="po-row">
        <Field label="Дата замовлення" value={formatSheetDay(order.orderDate)} />
        <div className="po-right">
          <Field label="Відповідальний" value={order.managerName} />
          <Field label="Термін виконання" value={formatSheetDay(item.dueDate)} />
        </div>
      </div>
      <SheetPairs
        rows={[
          ['Замовник:', order.clientName],
          ['Категорія:', description?.category ?? '—', 'Сезон:', description?.season ?? NOT_SET],
          ['Назва моделі:', item.modelName],
          [
            'Кількість:',
            formatSheetQuantity(item.quantity),
            'Розцінка:',
            formatSheetRate(item.sewingRate, order.permissions.seesSewingRate),
          ],
        ]}
      />
      <SheetFabric
        fabric={formatSheetFabric(item)}
        mainColor={item.mainColor || '—'}
        additionalColors={item.additionalColors.join(', ') || '—'}
      />
      <SheetComposition item={item} remarks={sheetRemarks(item)} />
      <SheetApplications item={item} />
      <SheetText title="Технічні зміни:" text={item.technicalChanges} stacked />
      <SheetText title="Додаткова інформація:" text={item.comment ?? order.comment} />
      <SheetText title="Розміри:" text={item.sizesText} />
      {passportLine && <div className="po-passport">{passportLine}</div>}
    </Box>
  );
}
