import type { ShipmentAddress } from './address';

/** What Nova Poshta says about a waybill, grouped (SHP-001 R-06). */
export type ShipmentState =
  | 'notChecked'
  | 'created'
  | 'inTransit'
  | 'atBranch'
  | 'received'
  | 'returned'
  | 'deleted'
  | 'notFound'
  | 'other';

/** The filter of the shipments list. */
export type ShipmentFilter = 'all' | 'active' | 'received';

/** One Nova Poshta waybill of a client. */
export interface Shipment {
  id: string;
  /** 14 digits. */
  waybillNumber: string;
  /** `yyyy-MM-dd`. */
  sentOn: string;
  seats: number;
  comment: string | null;
  address: ShipmentAddress;
  /** The client's legal entity the parcel went to (CP-004); null when not chosen. */
  legalEntity: { id: string; name: string; taxCode: string | null } | null;
  state: ShipmentState;
  /** Nova Poshta's own words. */
  statusText: string | null;
  scheduledOn: string | null;
  receivedAt: string | null;
  checkedAt: string | null;
  /** False once Nova Poshta says it was received. */
  canEdit: boolean;
  createdAt: string;
}

export interface ShipmentsPage {
  items: Shipment[];
  page: number;
  pageSize: number;
  total: number;
  /** The Nova Poshta key is set; false means statuses are not refreshed. */
  connected: boolean;
}

export interface ShipmentsQuery {
  customerId: string;
  filter: ShipmentFilter;
  page: number;
  pageSize: number;
}

/** The fields of the shipment drawer, as typed. */
export interface ShipmentForm {
  waybillNumber: string;
  sentOn: string;
  seats: string;
  comment: string;
  addressId: string;
  /** «Юрособа» (CP-004): null for «Не вказано», undefined while nobody has chosen. */
  legalEntityId: string | null | undefined;
}

/** «Адміністрування → Нова пошта» (SHP-001 R-09). */
export interface ShippingStatus {
  connected: boolean;
  lastRunAt: string | null;
  lastChecked: number;
  lastChanged: number;
  lastError: string | null;
  tracked: number;
  total: number;
}
