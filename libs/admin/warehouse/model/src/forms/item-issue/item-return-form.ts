import { formatMeters } from '../../mappers/format/warehouse-format';
import {
  noteError,
  operationDateError,
  parseStockMeters,
  positiveMetersError,
} from '../../validators/stock-operation-rules';

import type {
  ItemFabricPair,
  ReturnItemFabricBody,
} from '../../entities/issues/item-fabric-return';

export interface ItemReturnFormValues {
  /** «FAB-023|темно-сірий» of the pair; empty until chosen. */
  pairKey: string;
  meters: string;
  returnedOn: string;
  note: string;
}

export type ItemReturnErrors = Partial<Record<keyof ItemReturnFormValues, string>>;

export const itemPairKey = (pair: Pick<ItemFabricPair, 'fabricCode' | 'colorKey'>) =>
  `${pair.fabricCode}|${pair.colorKey}`;

/** Pairs that still hold fabric the item has not used up, so something can go back. */
export const returnablePairs = (pairs: readonly ItemFabricPair[]) =>
  pairs.filter((pair) => pair.consumed > 0);

/** The only returnable pair is chosen at once; the date is today. */
export function createItemReturnValues(
  pairs: readonly ItemFabricPair[],
  today: string,
): ItemReturnFormValues {
  const returnable = returnablePairs(pairs);
  return {
    pairKey: returnable.length === 1 ? itemPairKey(returnable[0]) : '',
    meters: '',
    returnedOn: today,
    note: '',
  };
}

const chosenPair = (values: ItemReturnFormValues, pairs: readonly ItemFabricPair[]) =>
  pairs.find((pair) => itemPairKey(pair) === values.pairKey) ?? null;

/** No more can come back than the item still holds of the pair. */
export function validateItemReturn(
  values: ItemReturnFormValues,
  pairs: readonly ItemFabricPair[],
): ItemReturnErrors {
  const errors: ItemReturnErrors = {};
  const pair = chosenPair(values, pairs);
  if (!pair) errors.pairKey = 'Оберіть тканину й колір.';
  const metersError = positiveMetersError(values.meters);
  const meters = parseStockMeters(values.meters);
  if (metersError) errors.meters = metersError;
  else if (pair && meters !== null && meters > pair.consumed)
    errors.meters = `Повернути можна не більше ${formatMeters(pair.consumed)}.`;
  const dateError = operationDateError(values.returnedOn);
  if (dateError) errors.returnedOn = dateError;
  const note = noteError(values.note);
  if (note) errors.note = note;
  return errors;
}

/** The body to send; null while the values do not pass {@link validateItemReturn}. */
export function itemReturnBody(
  values: ItemReturnFormValues,
  pairs: readonly ItemFabricPair[],
  operationId: string,
): ReturnItemFabricBody | null {
  const pair = chosenPair(values, pairs);
  const meters = parseStockMeters(values.meters);
  if (!pair || meters === null || Object.keys(validateItemReturn(values, pairs)).length > 0)
    return null;
  return {
    operationId,
    fabricCode: pair.fabricCode,
    color: pair.color,
    meters,
    returnedOn: values.returnedOn,
    note: values.note.trim() || null,
  };
}
