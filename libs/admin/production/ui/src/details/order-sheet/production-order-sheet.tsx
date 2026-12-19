import {
  applicationRows,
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
import { SheetPairs, SheetText } from './sheet-tables';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  /** «Відмітка часу» of the sheet. */
  printedAt: Date;
  /** Today as «2026-12-09», for the overdue remark. */
  today: string;
  /** «Паспорт моделі: … · 1 стор.» before its pages, or why the model has none; absent in the plain print. */
  passportLine?: string | null;
  /** Replaces «Ц-00071» while the task has no number yet (the preview before «Відправити в цех»). */
  taskNumber?: string;
}

/**
 * One item of an order as the paper form «ЗАВДАННЯ НА ВИРОБНИЦТВО» (one A4 sheet): the numbers, the people,
 * the model, the fabric, the saved composition, the logo, the technical changes, extra information and sizes.
 * The print uses it item by item; an on-screen view can use the same component.
 */
export function ProductionOrderSheet({
  order,
  item,
  printedAt,
  today,
  passportLine = null,
  taskNumber,
}: Props) {
  const { description } = item;
  return (
    <Box component="section" className="po-sheet" sx={sheetSx}>
      <div className="po-head">
        <span>{formatSheetQuote(order.quoteNumber)}</span>
        <span>Номер завдання: {taskNumber ?? formatTaskNumber(order.number)}</span>
        <span>Відмітка часу: {formatSheetTimestamp(printedAt)}</span>
      </div>
      <h2>ЗАВДАННЯ НА ВИРОБНИЦТВО</h2>
      <div className="po-meta">
        <div>
          <b>Дата замовлення</b>
          {formatSheetDay(order.orderDate)}
        </div>
        <div>
          <b>Відповідальний</b>
          {order.managerName}
        </div>
        <div>
          <b>Термін виконання</b>
          {formatSheetDay(item.dueDate)}
        </div>
      </div>
      <SheetPairs
        rows={[
          ['Замовник', order.clientName],
          ['Категорія', description?.category ?? '—', 'Сезон', description?.season ?? NOT_SET],
          ['Назва моделі', item.modelName],
          [
            'Кількість',
            formatSheetQuantity(item.quantity),
            'Розцінка',
            formatSheetRate(item.sewingRate, order.permissions.seesSewingRate),
          ],
          ['Тканина', formatSheetFabric(item), 'Колір основний', item.mainColor],
          ['Колір додатковий', item.additionalColors.join(', ') || '—'],
        ]}
      />
      <SheetComposition item={item} remarks={sheetRemarks(item, today)} />
      <SheetPairs
        rows={applicationRows(item).map((row) => ['Логотип', row.logo, 'Вид нанесення', row.kind])}
      />
      <SheetText title="Технічні зміни" text={item.technicalChanges} className="po-changes" />
      <SheetText title="Додаткова інформація" text={item.comment ?? order.comment} />
      <SheetText title="Розміри" text={item.sizesText} />
      {passportLine && <div className="po-cap">{passportLine}</div>}
      <div className="po-foot">
        Позиція {item.position} з {order.items.length}
      </div>
    </Box>
  );
}
