import type {
  FabricIssueLine,
  FabricIssueMovement,
  ItemFabric,
} from '../../entities/issues/item-fabric';
import type { FabricMovementRow } from '../../entities/movements/fabric-movement';

/** A row of «Фактична витрата»: one movement of an issue line, with what the line was for. */
export interface ItemUsageRow {
  movement: FabricIssueMovement;
  purpose: FabricIssueLine['purpose'];
  layer: FabricIssueLine['layer'];
  /** «Кількість виробів цього списання» of the record; null when it was not asked yet. */
  products: number | null;
}

/** The movements of the item's active issues, newest day first; reversed packages are left out. */
export function itemUsageRows(card: Pick<ItemFabric, 'issues'>): ItemUsageRow[] {
  return card.issues
    .filter((issue) => !issue.isReversed)
    .flatMap((issue) =>
      issue.lines.flatMap((line) =>
        line.movements.map((movement) => ({
          movement,
          purpose: line.purpose,
          layer: line.layer,
          products: issue.usedProducts,
        })),
      ),
    )
    .sort(
      (a, b) =>
        b.movement.operationDate.localeCompare(a.movement.operationDate) ||
        b.movement.id - a.movement.id,
    );
}

/** The row as «Рух тканини» has it, so its edit and «Скасувати» work on it unchanged. */
export function usageMovementRow(
  row: ItemUsageRow,
  card: Pick<ItemFabric, 'orderId' | 'itemId' | 'orderNumber' | 'modelName' | 'canIssue'>,
): FabricMovementRow {
  const x = row.movement;
  return {
    id: x.id,
    stockId: x.stockId,
    kind: 'Issue',
    operationDate: x.operationDate,
    createdAt: x.createdAt,
    fabricCode: x.fabricCode,
    groupCode: x.fabricCode,
    fabricName: x.fabricName,
    color: x.color,
    supplierName: null,
    document: null,
    orderId: card.orderId,
    itemId: card.itemId,
    orderNumber: card.orderNumber,
    modelName: card.modelName,
    destination: null,
    delta: -x.meters,
    metersAfter: 0,
    pairMetersAfter: null,
    perProduct: null,
    note: x.note,
    createdByName: x.createdByName,
    isReversed: false,
    reversesMovementId: null,
    canReverse: false,
    isVoided: x.isVoided,
    revision: x.revision,
    canEdit: card.canIssue && x.canEdit,
  };
}
