import type { FabricIssuePurpose, FabricLayer } from './item-fabric';

/** A movement of an issue line: one row of «Фактична витрата», edited and voided as a movement. */
export interface FabricIssueMovement {
  id: number;
  stockId: number;
  /** Edits, voids and restores so far; sent back as the expected revision. */
  revision: number;
  operationDate: string;
  fabricCode: string;
  fabricName: string;
  color: string;
  /** Metres spent; 0 while voided. */
  meters: number;
  note: string | null;
  createdByName: string;
  createdAt: string;
  isVoided: boolean;
  /** Not cancelled: may be corrected or voided. */
  canEdit: boolean;
}

export interface FabricIssueLine {
  id: number;
  purpose: FabricIssuePurpose;
  planFabricCode: string | null;
  planColorKey: string | null;
  plannedMeters: number | null;
  stockId: number;
  fabricCode: string;
  fabricName: string;
  color: string;
  meters: number;
  coveredMeters: number;
  layer: FabricLayer | null;
  note: string | null;
  /** Every movement of the line is «Скасовано». */
  isVoided: boolean;
  /** One per stock line the metres came from. */
  movements: FabricIssueMovement[];
}

/** Plan and fact of one planned part for the products cut or written off by one issue. */
export interface FabricIssueComparison {
  planFabricCode: string;
  planColorKey: string;
  color: string;
  plan: number;
  actual: number;
  /** Fact minus plan; positive is overspending. */
  difference: number;
  perProduct: number;
}

export interface FabricIssue {
  id: number;
  issuedOn: string;
  note: string | null;
  createdByName: string;
  createdAt: string;
  isReversed: boolean;
  reversedAt: string | null;
  reversedByName: string | null;
  reverseReason: string | null;
  /** Products cut; null for issues recorded before issues by cutting. */
  issuedQuantity: number | null;
  /** «Кількість виробів цього списання»; null for issues by cutting and older records (WH-D78). */
  usedProducts: number | null;
  comparison: FabricIssueComparison[];
  lines: FabricIssueLine[];
}
