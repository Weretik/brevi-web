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

import type { FabricLayer, FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

/** «FAB-023|темно-сірий»: the planned part a line covers. */
export const planPartKey = (part: Pick<FabricPlanPart, 'fabricCode' | 'colorKey'>) =>
  `${part.fabricCode}|${part.colorKey}`;

export interface ItemIssueLineValues {
  key: string;
  /** The planned part of a row moved from the plan; null: the server finds the part itself (WH-D71). */
  partKey: string | null;
  /** Canonical code and colour key of a pair the stock holds. */
  fabricCode: string | null;
  colorKey: string | null;
  meters: string;
  /** Role of the fabric; it closes only a planned part of the same role. */
  layer: FabricLayer;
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

/** A line prefilled with the planned pair of a part, when the stock holds it. */
export function issueLineFor(
  part: FabricPlanPart | null,
  fabrics: readonly FabricStockFabric[],
  usedOn: string,
): ItemIssueLineValues {
  const pair = part ? findStockPair(fabrics, part.fabricCode, part.colorKey) : null;
  return {
    key: lineKey(),
    partKey: null,
    fabricCode: pair?.fabric.fabricCode ?? null,
    colorKey: pair?.color.colorKey ?? null,
    meters: '',
    layer: part?.layer ?? 'Upper',
    note: '',
    usedOn,
  };
}

/** One row with the fabric of the first part still missing, if any; metres are what was really used, so they start empty. */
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

/**
 * Another fabric while several fabrics of its role are still planned: nobody is asked what it replaced,
 * so their booking stays until each is written off or the item is «Завершено».
 */
export const leavesPlanBooked = (
  values: ItemIssueFormValues,
  card: Pick<ItemFabric, 'plan'>,
  fabrics: readonly FabricStockFabric[],
) =>
  values.lines.some((line) => {
    const pair = issueLinePair(line, fabrics);
    if (!pair || line.partKey !== null) return false;
    const sameRole = card.plan.filter((part) => part.layer === line.layer);
    const planned = sameRole.some(
      (part) =>
        pair.fabric.codes.includes(part.fabricCode) && pair.color.colorKey === part.colorKey,
    );
    return !planned && sameRole.filter((part) => part.missing > 0).length > 1;
  });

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
