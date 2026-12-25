import type { FabricMovementRow } from '../../entities/movements/fabric-movement';

/** «Операція» of a journal row, a return being «Прихід»: only «Прихід» or «Розхід»; an adjustment or a cancelling movement goes by the sign of its change. */
export function movementOperationLabel(row: FabricMovementRow): string {
  switch (row.kind) {
    case 'Receipt':
    case 'Opening':
    case 'Return':
      return 'Прихід';
    case 'Issue':
      return 'Розхід';
    case 'Adjustment':
    case 'Reversal':
      return row.delta < 0 ? 'Розхід' : 'Прихід';
  }
}

/**
 * «Звідки / куди»: the task and model of an issue (`Ц-12 · Халат`), the supplier and document of a receipt,
 * «Куди використано» of a one-off issue, the reason of an adjustment; null where there is nothing to say.
 */
export function movementSource(row: FabricMovementRow): string | null {
  if (row.orderNumber !== null) {
    const task = `Ц-${row.orderNumber}${row.modelName ? ` · ${row.modelName}` : ''}`;
    return row.kind === 'Return' ? `Повернення з ${task}` : task;
  }
  if (row.kind === 'Receipt' || row.kind === 'Opening') {
    const parts = [row.supplierName, row.document].filter(Boolean);
    return parts.length ? parts.join(' · ') : null;
  }
  if (row.kind === 'Issue') return row.destination ?? 'Без завдання';
  if (row.kind === 'Adjustment') return row.note;
  return null;
}

/** «Відмінено» marks of a row: a voided movement keeps no effect, a reversed one has its opposite movement. */
export function movementCancelMark(row: FabricMovementRow): string | null {
  if (row.isVoided) return 'Прибрано з обліку';
  if (row.isReversed) return 'Скасовано';
  return null;
}
