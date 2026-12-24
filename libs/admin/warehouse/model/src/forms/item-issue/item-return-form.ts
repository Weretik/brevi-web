import { formatMeters } from '../../mappers/format/warehouse-format';
import {
  noteError,
  operationDateError,
  parseStockMeters,
} from '../../validators/stock-operation-rules';

import type {
  ItemFabricPair,
  ReturnItemFabricBody,
} from '../../entities/issues/item-fabric-return';

export interface ItemReturnFormValues {
  /** «FAB-023|темно-сірий» of the pair; empty until chosen. */
  pairKey: string;
  /** «Фактично використано»: the rest of what was written off goes back. */
  used: string;
  returnedOn: string;
  note: string;
}

export type ItemReturnErrors = Partial<Record<keyof ItemReturnFormValues, string>>;

export const itemPairKey = (pair: Pick<ItemFabricPair, 'fabricCode' | 'colorKey'>) =>
  `${pair.fabricCode}|${pair.colorKey}`;

/** Pairs with metres written off and not returned yet. */
export const returnablePairs = (pairs: readonly ItemFabricPair[]) =>
  pairs.filter((pair) => pair.consumed > 0);

const metersText = (value: number) => String(value).replace('.', ',');

/** A chosen pair counts as used up until the person says less was used, so nothing used is offered back. */
export const chooseReturnPair = (
  pairKey: string,
  pairs: readonly ItemFabricPair[],
): Pick<ItemReturnFormValues, 'pairKey' | 'used'> => {
  const pair = pairs.find((x) => itemPairKey(x) === pairKey);
  return { pairKey, used: pair ? metersText(pair.consumed) : '' };
};

/** The only returnable pair is chosen at once; the date is today. */
export function createItemReturnValues(
  pairs: readonly ItemFabricPair[],
  today: string,
): ItemReturnFormValues {
  const returnable = returnablePairs(pairs);
  return {
    ...chooseReturnPair(returnable.length === 1 ? itemPairKey(returnable[0]) : '', pairs),
    returnedOn: today,
    note: '',
  };
}

const chosenPair = (values: ItemReturnFormValues, pairs: readonly ItemFabricPair[]) =>
  pairs.find((pair) => itemPairKey(pair) === values.pairKey) ?? null;

/** Metres that go back: written off minus really used; null while either is unknown or more was used. */
export function returnedMeters(
  values: ItemReturnFormValues,
  pairs: readonly ItemFabricPair[],
): number | null {
  const pair = chosenPair(values, pairs);
  const used = parseStockMeters(values.used);
  if (!pair || used === null || used < 0 || used > pair.consumed) return null;
  return Math.round((pair.consumed - used) * 100) / 100;
}

/** Only what was written off and not used can come back. */
export function validateItemReturn(
  values: ItemReturnFormValues,
  pairs: readonly ItemFabricPair[],
): ItemReturnErrors {
  const errors: ItemReturnErrors = {};
  const pair = chosenPair(values, pairs);
  if (!pair) errors.pairKey = 'Оберіть тканину й колір.';
  const used = parseStockMeters(values.used);
  if (used === null || used < 0) errors.used = 'Метри — число від нуля, до двох знаків після коми.';
  else if (pair && used > pair.consumed)
    errors.used = `Списано лише ${formatMeters(pair.consumed)}. Якщо пішло більше, додайте витрату.`;
  else if (pair && used === pair.consumed)
    errors.used = 'Усе списане використано: повертати нічого.';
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
  const meters = returnedMeters(values, pairs);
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
