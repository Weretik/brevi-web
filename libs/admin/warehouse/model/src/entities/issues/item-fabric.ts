import type { FabricIssue } from './fabric-issue';
import type { ItemFabricPair } from './item-fabric-return';

export const FABRIC_ISSUE_MAX_LINES = 20;
export const FABRIC_ISSUE_LINE_NOTE_MAX_LENGTH = 500;
export const FABRIC_ISSUE_ITEM_SEARCH_MAX_LENGTH = 100;

export const fabricIssuePurposes = ['Planned', 'Replacement', 'Additional'] as const;
export type FabricIssuePurpose = (typeof fabricIssuePurposes)[number];

export const fabricIssuePurposeLabels: Record<FabricIssuePurpose, string> = {
  Planned: 'Планова',
  Replacement: 'Заміна',
  Additional: 'Немає в плані',
};

/** Layers of a product: the norms give only «Верх»; a row of «Фактична витрата» says its own. */
export const fabricLayers = ['Upper', 'Lining', 'Insulation', 'Fleece'] as const;
export type FabricLayer = (typeof fabricLayers)[number];

export const fabricLayerLabels: Record<FabricLayer, string> = {
  Upper: 'Верх',
  Lining: 'Підкладка',
  Insulation: 'Утеплювач',
  Fleece: 'Фліс',
};

/** A planned part of an item: one fabric, colour and layer of its saved (or today's) plan. */
export interface FabricPlanPart {
  fabricCode: string;
  color: string;
  colorKey: string;
  layer: FabricLayer;
  planned: number;
  /** What issues closed of the part: a replacement closes it too. */
  covered: number;
  /** Metres of this very fabric and colour; a replacement has its own row in `outside`. */
  issued: number;
  /** Still held for the item; 0 once any usage of the item is recorded or the order is not «Нове». */
  reserved: number;
  stockId: number | null;
  stockMeters: number;
  stockAvailable: number;
  /** Metres of the plan not written off yet; offered for the usage, never booked (WH-D77). */
  missing: number;
  /** Returned to the stock from this part. */
  returned: number;
  /** Issued minus returned: what the item used. */
  consumed: number;
  /** The plan of the products cut so far. */
  cutPlan: number;
  /** Used above the plan of the products cut; 0 when within it. */
  overuse: number;
}

/** A fabric and colour the item used that its plan does not have (WH-D74). */
export interface ItemOutsideFabric {
  fabricCode: string;
  fabricName: string;
  color: string;
  colorKey: string;
  layer: FabricLayer | null;
  /** «Заміна»: the plan has this layer; otherwise the plan knows nothing of it. */
  replaces: boolean;
  /** The planned part it replaced; null when it could be any of several. */
  planFabricCode: string | null;
  planColorKey: string | null;
  issued: number;
  returned: number;
  consumed: number;
  /** Used beyond what was left of the replaced plan; adds to the overuse of the parts. */
  overuse: number;
}

export type {
  FabricIssue,
  FabricIssueComparison,
  FabricIssueLine,
  FabricIssueMovement,
} from './fabric-issue';

/** The fabric card of an order item: plan by part, issues, and whether the person may issue. */
export interface ItemFabric {
  orderId: number;
  itemId: number;
  orderNumber: number;
  clientName: string;
  modelName: string;
  orderVersion: number;
  isOpen: boolean;
  fabricCode: string | null;
  fabricName: string | null;
  quantity: number;
  hasNorm: boolean;
  /** 0 while the plan follows today's norm; the first issue saves it. */
  planVersion: number;
  planMissing: string | null;
  plan: FabricPlanPart[];
  issued: number;
  issues: FabricIssue[];
  canIssue: boolean;
  /** Products cut by the issues. */
  cut: number;
  /** Metres returned to the stock over every pair. */
  returned: number;
  /** Every pair issued to the item, with what came back. */
  pairs: ItemFabricPair[];
  /** The person may return unused fabric of this item. */
  canReturn: boolean;
  /** Used fabrics the plan does not have, a row per fabric, colour and layer. */
  outside: ItemOutsideFabric[];
}

/** An item of an open order found for «Видача на завдання». */
export interface FabricIssueItem {
  orderId: number;
  orderNumber: number;
  clientName: string;
  itemId: number;
  modelName: string;
  fabricCode: string | null;
  fabricName: string | null;
  quantity: number;
}

export interface FabricIssueItems {
  items: FabricIssueItem[];
  hasMore: boolean;
}

export interface CreateItemIssueBody {
  operationId: string;
  orderVersion: number;
  planVersion: number;
  issuedOn: string;
  /** Products cut; null for «Фактична витрата». */
  issuedQuantity: number | null;
  /** «Кількість виробів цього списання»: products of this usage (WH-D78). */
  usedProducts: number | null;
  note: string | null;
  lines: {
    fabricCode: string;
    color: string;
    expectedVersion: string | null;
    meters: number;
    planFabricCode: string | null;
    planColorKey: string | null;
    layer: FabricLayer | null;
    note: string | null;
    /** The day the fabric was really used. */
    usedOn: string;
  }[];
}

export interface RefreshItemPlanBody {
  orderVersion: number;
  planVersion: number;
}

/** What the stock can give a new task for one asked fabric and colour (blank colour: the fabric of every colour). */
export interface FabricAvailabilityPair {
  fabricCode: string;
  color: string;
  /** Physical balance. */
  stock: number;
  /** Held by open tasks created earlier. */
  reserved: number;
  /** Stock minus what is held, not below zero. */
  free: number;
}
