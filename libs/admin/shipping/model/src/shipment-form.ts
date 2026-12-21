import type { Shipment, ShipmentForm } from './shipment';

/** «20 4501 2345 6789» → «20450123456789», or null when it is not 14 digits. */
export function normalizeWaybill(value: string): string | null {
  const text = value.replace(/[\s-]/g, '');
  return /^\d{14}$/.test(text) ? text : null;
}

/** Today in Kyiv as `yyyy-MM-dd`. */
export function kyivToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(now);
}

export function emptyShipmentForm(addressId: string, today: string): ShipmentForm {
  return {
    waybillNumber: '',
    sentOn: today,
    seats: '1',
    comment: '',
    addressId,
    legalEntityId: undefined,
  };
}

/** A shipment's own fields; its address is not offered again when that address was removed. */
export function shipmentFormOf(shipment: Shipment, addressId: string): ShipmentForm {
  return {
    waybillNumber: shipment.waybillNumber,
    sentOn: shipment.sentOn,
    seats: String(shipment.seats),
    comment: shipment.comment ?? '',
    addressId,
    legalEntityId: shipment.legalEntity?.id ?? null,
  };
}

/** Ukrainian messages for the empty or wrong fields; the server checks the same rules. */
export function shipmentFormErrors(
  form: ShipmentForm,
  today: string,
): Partial<Record<keyof ShipmentForm, string>> {
  const errors: Partial<Record<keyof ShipmentForm, string>> = {};
  if (!normalizeWaybill(form.waybillNumber))
    errors.waybillNumber = 'ТТН Нової пошти — 14 цифр, наприклад 20450123456789.';
  if (!form.sentOn) errors.sentOn = 'Вкажіть дату відправки.';
  else if (form.sentOn > today) errors.sentOn = 'Дата відправки не може бути в майбутньому.';
  const seats = Number(form.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 99)
    errors.seats = 'Кількість місць — від 1 до 99.';
  if (!form.addressId) errors.addressId = 'Оберіть адресу доставки клієнта.';
  return errors;
}
