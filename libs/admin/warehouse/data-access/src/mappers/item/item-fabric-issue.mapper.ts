import { fabricIssuePurposes, fabricLayers } from '@admin/warehouse/model';

import {
  boolean,
  dateTime,
  day,
  decimal,
  integer,
  list,
  nonEmptyText,
  nullableDateTime,
  nullableInteger,
  nullableNumber,
  nullableText,
  oneOf,
  record,
  text,
} from '../../validators/warehouse-response';

import type { FabricIssue, FabricIssueMovement, FabricLayer } from '@admin/warehouse/model';

export const nullableLayer = (value: unknown): FabricLayer | null =>
  value === null || value === undefined ? null : oneOf(value, fabricLayers, 'шар');

const usageMovement = (value: unknown): FabricIssueMovement => {
  const x = record(value, 'рух рядка видачі');
  return {
    id: integer(x['id'], 'id руху', 1),
    stockId: integer(x['stockId'], 'рядок складу', 1),
    revision: integer(x['revision'], 'версія руху'),
    operationDate: day(x['operationDate'], 'дата витрати'),
    fabricCode: nonEmptyText(x['fabricCode'], 'код тканини'),
    fabricName: text(x['fabricName'], 'тканина'),
    color: nonEmptyText(x['color'], 'колір'),
    meters: decimal(x['meters'], 'метри'),
    note: nullableText(x['note'], 'примітка'),
    createdByName: nonEmptyText(x['createdByName'], 'хто записав'),
    createdAt: dateTime(x['createdAt'], 'час запису'),
    isVoided: boolean(x['isVoided'], 'скасовано'),
    canEdit: boolean(x['canEdit'], 'можна виправити'),
  };
};

export const itemFabricIssue = (value: unknown): FabricIssue => {
  const row = record(value, 'видача');
  return {
    id: integer(row['id'], 'id видачі', 1),
    issuedOn: day(row['issuedOn'], 'дата видачі'),
    note: nullableText(row['note'], 'примітка'),
    createdByName: nonEmptyText(row['createdByName'], 'хто видав'),
    createdAt: dateTime(row['createdAt'], 'час видачі'),
    isReversed: boolean(row['isReversed'], 'скасовано'),
    reversedAt: nullableDateTime(row['reversedAt'], 'час скасування'),
    reversedByName: nullableText(row['reversedByName'], 'хто скасував'),
    reverseReason: nullableText(row['reverseReason'], 'причина скасування'),
    issuedQuantity: nullableInteger(row['issuedQuantity'], 'виробів розкроєно', 1),
    usedProducts: nullableInteger(row['usedProducts'], 'виробів цього списання', 1),
    comparison: list(row['comparison'], 'план і факт').map((item) => {
      const x = record(item, 'план і факт');
      return {
        planFabricCode: nonEmptyText(x['planFabricCode'], 'код тканини плану'),
        planColorKey: nonEmptyText(x['planColorKey'], 'колір плану'),
        color: nonEmptyText(x['color'], 'колір'),
        plan: decimal(x['plan'], 'план'),
        actual: decimal(x['actual'], 'факт'),
        difference: decimal(x['difference'], 'різниця'),
        perProduct: decimal(x['perProduct'], 'на виріб'),
      };
    }),
    lines: list(row['lines'], 'рядки видачі').map((item) => {
      const x = record(item, 'рядок видачі');
      return {
        id: integer(x['id'], 'id рядка', 1),
        purpose: oneOf(x['purpose'], fabricIssuePurposes, 'призначення'),
        planFabricCode: nullableText(x['planFabricCode'], 'код тканини плану'),
        planColorKey: nullableText(x['planColorKey'], 'плановий колір'),
        plannedMeters: nullableNumber(x['plannedMeters'], 'план'),
        stockId: integer(x['stockId'], 'рядок складу', 1),
        fabricCode: nonEmptyText(x['fabricCode'], 'код тканини'),
        fabricName: text(x['fabricName'], 'тканина'),
        color: nonEmptyText(x['color'], 'колір'),
        meters: decimal(x['meters'], 'метри'),
        coveredMeters: decimal(x['coveredMeters'], 'покрито'),
        layer: nullableLayer(x['layer']),
        note: nullableText(x['note'], 'примітка рядка'),
        isVoided: boolean(x['isVoided'], 'скасовано'),
        movements: list(x['movements'], 'рухи рядка').map(usageMovement),
      };
    }),
  };
};
