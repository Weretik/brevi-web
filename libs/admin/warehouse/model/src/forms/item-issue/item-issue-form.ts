import {
  FABRIC_ISSUE_LINE_NOTE_MAX_LENGTH,
  FABRIC_ISSUE_MAX_LINES,
} from '../../entities/issues/item-fabric';
import { findStockPair } from '../../queries/stock/fabric-stock-search';
import {
  noteError,
  operationDateError,
  positiveMetersError,
} from '../../validators/stock-operation-rules';

import type {
  FabricIssuePurpose,
  FabricLayer,
  FabricPlanPart,
  ItemFabric,
} from '../../entities/issues/item-fabric';
import type { FabricStockFabric, FabricStockPair } from '../../entities/stock/fabric-stock';

/** «FAB-023|темно-сірий»: the planned part a line covers. */
export const planPartKey = (part: Pick<FabricPlanPart, 'fabricCode' | 'colorKey'>) =>
  `${part.fabricCode}|${part.colorKey}`;

export interface ItemIssueLineValues {
  key: string;
  /** The planned part the line covers; null for fabric above the plan. */
  partKey: string | null;
  /** Canonical code and colour key of a pair the stock holds. */
  fabricCode: string | null;
  colorKey: string | null;
  meters: string;
  /** Role of an additional line. */
  layer: FabricLayer | null;
  note: string;
  /** The day the fabric was really used. */
  usedOn: string;
}

/** «Фактична витрата»: rows of what an item really used, each on its own day (WH-D69). */
export interface ItemIssueFormValues {
  note: string;
  lines: ItemIssueLineValues[];
}

export interface ItemIssueErrors {
  note?: string;
  lines?: string;
  line: Record<
    string,
    Partial<Record<'fabricCode' | 'colorKey' | 'meters' | 'note' | 'usedOn', string>>
  >;
}

let nextKey = 0;
const lineKey = () => `issue-line-${++nextKey}`;

/** A line for a part: the planned pair when the stock holds it. */
export function issueLineFor(
  part: FabricPlanPart | null,
  fabrics: readonly FabricStockFabric[],
  usedOn: string,
): ItemIssueLineValues {
  const pair = part ? findStockPair(fabrics, part.fabricCode, part.colorKey) : null;
  return {
    key: lineKey(),
    partKey: part ? planPartKey(part) : null,
    fabricCode: pair?.fabric.fabricCode ?? null,
    colorKey: pair?.color.colorKey ?? null,
    meters: '',
    layer: null,
    note: '',
    usedOn,
  };
}

/** One row for the first part still missing (or above the plan); metres are what was really used, so they start empty. */
export function createItemIssueValues(
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  today: string,
): ItemIssueFormValues {
  const part = card.plan.find((x) => x.missing > 0) ?? null;
  return { note: '', lines: [issueLineFor(part, fabrics, today)] };
}

export const issueLinePair = (
  line: Pick<ItemIssueLineValues, 'fabricCode' | 'colorKey'>,
  fabrics: readonly FabricStockFabric[],
) => findStockPair(fabrics, line.fabricCode, line.colorKey);

export const issueLinePart = (line: Pick<ItemIssueLineValues, 'partKey'>, card: ItemFabric) =>
  line.partKey === null ? null : (card.plan.find((x) => planPartKey(x) === line.partKey) ?? null);

/** What the server will call the line: the planned pair is «планова», another pair «заміна». */
export function issueLinePurpose(
  part: FabricPlanPart | null,
  pair: FabricStockPair | null,
): FabricIssuePurpose {
  if (!part) return 'Additional';
  return pair &&
    pair.fabric.codes.includes(part.fabricCode) &&
    pair.color.colorKey === part.colorKey
    ? 'Planned'
    : 'Replacement';
}

export function validateItemIssue(
  values: ItemIssueFormValues,
  fabrics: readonly FabricStockFabric[],
): ItemIssueErrors {
  const errors: ItemIssueErrors = { line: {} };
  const note = noteError(values.note);
  if (note) errors.note = note;
  if (values.lines.length === 0 || values.lines.length > FABRIC_ISSUE_MAX_LINES)
    errors.lines = `Додайте від 1 до ${FABRIC_ISSUE_MAX_LINES} рядків.`;
  for (const line of values.lines) {
    const own: ItemIssueErrors['line'][string] = {};
    if (!line.fabricCode) own.fabricCode = 'Оберіть тканину зі складу.';
    else if (!issueLinePair(line, fabrics)) own.colorKey = 'Оберіть колір зі складу.';
    const meters = positiveMetersError(line.meters);
    if (meters) own.meters = meters;
    const day = operationDateError(line.usedOn);
    if (day) own.usedOn = day;
    if (line.note.trim().length > FABRIC_ISSUE_LINE_NOTE_MAX_LENGTH)
      own.note = `Не довше ${FABRIC_ISSUE_LINE_NOTE_MAX_LENGTH} символів.`;
    if (Object.keys(own).length) errors.line[line.key] = own;
  }
  return errors;
}

export const hasItemIssueErrors = (errors: ItemIssueErrors) =>
  Boolean(errors.note || errors.lines || Object.keys(errors.line).length);
