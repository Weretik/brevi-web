import type { components } from '@admin/shared/contracts';
import type {
  AddressForm,
  DeliveryAddress,
  DeliveryKind,
  Shipment,
  ShipmentForm,
  ShipmentState,
  ShipmentsPage,
  ShippingStatus,
} from '@admin/shipping/model';

type Schemas = components['schemas'];

const kinds: readonly DeliveryKind[] = ['branch', 'postomat', 'courier'];
const states: readonly ShipmentState[] = [
  'notChecked',
  'created',
  'inTransit',
  'atBranch',
  'received',
  'returned',
  'deleted',
  'notFound',
  'other',
];

const toKind = (value: string): DeliveryKind => kinds.find((kind) => kind === value) ?? 'branch';
const toState = (value: string): ShipmentState =>
  states.find((state) => state === value) ?? 'other';

export const mapAddress = (value: Schemas['DeliveryAddressDto']): DeliveryAddress => ({
  ...value,
  kind: toKind(value.kind),
  label: value.label ?? null,
  comment: value.comment ?? null,
});

export const mapAddresses = (value: Schemas['DeliveryAddressDto'][]): DeliveryAddress[] =>
  value.map(mapAddress);

export const mapShipment = ({
  legalEntityId,
  legalEntityName,
  legalEntityTaxCode,
  ...value
}: Schemas['ShipmentDto']): Shipment => ({
  ...value,
  legalEntity: legalEntityId
    ? { id: legalEntityId, name: legalEntityName ?? '', taxCode: legalEntityTaxCode ?? null }
    : null,
  comment: value.comment ?? null,
  address: { ...value.address, kind: toKind(value.address.kind) },
  state: toState(value.state),
  statusText: value.statusText ?? null,
  scheduledOn: value.scheduledOn ?? null,
  receivedAt: value.receivedAt ?? null,
  checkedAt: value.checkedAt ?? null,
});

export const mapShipmentsPage = (value: Schemas['ShipmentsPageDto']): ShipmentsPage => ({
  items: value.items.map(mapShipment),
  page: value.page,
  pageSize: value.pageSize,
  total: value.total,
  connected: value.connected,
});

export const mapShippingStatus = (value: Schemas['ShippingStatusDto']): ShippingStatus => ({
  ...value,
  lastRunAt: value.lastRunAt ?? null,
  lastError: value.lastError ?? null,
});

const optional = (value: string) => (value.trim() ? value.trim() : null);

/** The form as the API takes it: trimmed, empty optional fields as null. */
export const addressBody = (form: AddressForm): Schemas['UpdateDeliveryAddressRequest'] => ({
  kind: form.kind,
  city: form.city.trim(),
  point: form.point.trim(),
  recipientName: form.recipientName.trim(),
  recipientPhone: form.recipientPhone.trim(),
  label: optional(form.label),
  comment: optional(form.comment),
});

export const shipmentBody = (form: ShipmentForm): Schemas['UpdateShipmentRequest'] => ({
  waybillNumber: form.waybillNumber.replace(/[\s-]/g, ''),
  sentOn: form.sentOn,
  seats: Number(form.seats),
  comment: optional(form.comment),
  addressId: form.addressId,
  legalEntityId: form.legalEntityId ?? null,
});
