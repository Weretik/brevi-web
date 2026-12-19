/** How the parcel reaches the client (BreviERP SHP-001 R-01). */
export type DeliveryKind = 'branch' | 'postomat' | 'courier';

/** One delivery address of a client on the tab «Відправки». */
export interface DeliveryAddress {
  id: string;
  kind: DeliveryKind;
  city: string;
  /** Branch or locker number, or street, house and flat for a courier. */
  point: string;
  recipientName: string;
  /** 12 digits `380XXXXXXXXX`. */
  recipientPhone: string;
  label: string | null;
  comment: string | null;
  isDefault: boolean;
  /** «Київ, відділення №12». */
  title: string;
  createdAt: string;
}

/** The fields of the address drawer, as typed. */
export interface AddressForm {
  kind: DeliveryKind;
  city: string;
  point: string;
  recipientName: string;
  recipientPhone: string;
  label: string;
  comment: string;
}

/** The address a shipment keeps (a copy made when it was added). */
export interface ShipmentAddress {
  kind: DeliveryKind;
  city: string;
  point: string;
  recipientName: string;
  recipientPhone: string;
  title: string;
}
