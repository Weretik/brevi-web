import type { Shipment, ShipmentFilter, ShipmentState, ShippingStatus } from './shipment';

export const shipmentStateLabels: Readonly<Record<ShipmentState, string>> = {
  notChecked: 'Не перевірено',
  created: 'Створено',
  inTransit: 'В дорозі',
  atBranch: 'У відділенні',
  received: 'Отримано',
  returned: 'Повернення',
  deleted: 'Видалено',
  notFound: 'Не знайдено',
  other: 'Інше',
};

export const shipmentFilterLabels: Readonly<Record<ShipmentFilter, string>> = {
  all: 'Усі',
  active: 'В дорозі',
  received: 'Отримані',
};

/** States a manager should look at: the parcel went back, was deleted or Nova Poshta does not know it. */
export function isProblemState(state: ShipmentState): boolean {
  return state === 'returned' || state === 'deleted' || state === 'notFound';
}

/** `20450123456789` → `20 4501 2345 6789`, as the Nova Poshta cabinet shows it. */
export function formatWaybill(value: string): string {
  return /^\d{14}$/.test(value)
    ? `${value.slice(0, 2)} ${value.slice(2, 6)} ${value.slice(6, 10)} ${value.slice(10)}`
    : value;
}

/** `2026-12-19` → `19.12.2026`. */
export function formatDay(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}.${month}.${year}` : value;
}

/** A moment in Kyiv time, `19.12.2026 14:05`. */
export function formatMoment(value: string): string {
  return new Intl.DateTimeFormat('uk-UA', {
    timeZone: 'Europe/Kyiv',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(new Date(value))
    .replace(',', '');
}

/** The second line under the state: delivery plan or when it was received. */
export function shipmentStatusHint(shipment: Shipment): string | null {
  if (shipment.receivedAt) return `Отримано ${formatMoment(shipment.receivedAt)}`;
  if (shipment.scheduledOn && shipment.state !== 'received')
    return `Планова доставка ${formatDay(shipment.scheduledOn)}`;
  return null;
}

/** Only the problems of the Nova Poshta connection, each with its reason (Admin UI rule). */
export function shippingProblems(status: ShippingStatus): string[] {
  if (!status.connected)
    return [
      'Нову пошту не підключено: немає API-ключа (секрет nova-poshta-api-key). Статуси ТТН не оновлюються.',
    ];
  const problems: string[] = [];
  if (status.lastError) problems.push(`Останнє оновлення статусів не вдалося: ${status.lastError}`);
  if (!status.lastRunAt && status.tracked > 0)
    problems.push('Статуси ще не оновлювалися: увімкніть «Статуси Нової пошти» у «Фонові задачі».');
  return problems;
}
