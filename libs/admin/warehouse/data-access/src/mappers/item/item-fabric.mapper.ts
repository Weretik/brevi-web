import { fabricLayers } from '@admin/warehouse/model';

import { itemFabricIssue, nullableLayer } from './item-fabric-issue.mapper';
import {
  boolean,
  decimal,
  integer,
  list,
  nonEmptyText,
  nullableInteger,
  nullableText,
  oneOf,
  record,
  text,
} from '../../validators/warehouse-response';

import type {
  FabricAvailabilityPair,
  FabricIssueItems,
  FabricPlanPart,
  ItemFabric,
  ItemFabricPair,
  ItemOutsideFabric,
} from '@admin/warehouse/model';

const planPart = (value: unknown): FabricPlanPart => {
  const row = record(value, 'план позиції');
  return {
    fabricCode: nonEmptyText(row['fabricCode'], 'код тканини'),
    color: nonEmptyText(row['color'], 'колір'),
    colorKey: nonEmptyText(row['colorKey'], 'ключ кольору'),
    layer: oneOf(row['layer'], fabricLayers, 'шар'),
    planned: decimal(row['planned'], 'план'),
    covered: decimal(row['covered'], 'покрито'),
    issued: decimal(row['issued'], 'видано'),
    reserved: decimal(row['reserved'], 'бронь'),
    stockId: nullableInteger(row['stockId'], 'рядок складу', 1),
    stockMeters: decimal(row['stockMeters'], 'на складі'),
    stockAvailable: decimal(row['stockAvailable'], 'доступно'),
    missing: decimal(row['missing'], 'ще не розкроєно'),
    returned: decimal(row['returned'], 'повернено'),
    consumed: decimal(row['consumed'], 'використано'),
    cutPlan: decimal(row['cutPlan'], 'план розкроєного'),
    overuse: decimal(row['overuse'], 'перевитрата'),
  };
};

const pairFlow = (value: unknown): ItemFabricPair => {
  const row = record(value, 'тканина позиції по парі');
  return {
    fabricCode: nonEmptyText(row['fabricCode'], 'код тканини'),
    colorKey: nonEmptyText(row['colorKey'], 'ключ кольору'),
    color: nonEmptyText(row['color'], 'колір'),
    issued: decimal(row['issued'], 'видано'),
    returned: decimal(row['returned'], 'повернено'),
    consumed: decimal(row['consumed'], 'використано'),
  };
};

const outsideFabric = (value: unknown): ItemOutsideFabric => {
  const row = record(value, 'тканина поза планом');
  return {
    fabricCode: nonEmptyText(row['fabricCode'], 'код тканини'),
    fabricName: text(row['fabricName'], 'тканина'),
    color: nonEmptyText(row['color'], 'колір'),
    colorKey: nonEmptyText(row['colorKey'], 'ключ кольору'),
    layer: nullableLayer(row['layer']),
    replaces: boolean(row['replaces'], 'заміна'),
    planFabricCode: nullableText(row['planFabricCode'], 'код тканини плану'),
    planColorKey: nullableText(row['planColorKey'], 'плановий колір'),
    issued: decimal(row['issued'], 'видано'),
    returned: decimal(row['returned'], 'повернено'),
    consumed: decimal(row['consumed'], 'використано'),
    overuse: decimal(row['overuse'], 'перевитрата'),
  };
};

export function mapItemFabric(value: unknown): ItemFabric {
  const row = record(value, 'тканина позиції');
  return {
    orderId: integer(row['orderId'], 'завдання', 1),
    itemId: integer(row['itemId'], 'позиція', 1),
    orderNumber: integer(row['orderNumber'], 'номер завдання'),
    clientName: text(row['clientName'], 'клієнт'),
    modelName: text(row['modelName'], 'модель'),
    orderVersion: integer(row['orderVersion'], 'версія завдання', 1),
    isOpen: boolean(row['isOpen'], 'завдання відкрите'),
    fabricCode: nullableText(row['fabricCode'], 'код тканини'),
    fabricName: nullableText(row['fabricName'], 'тканина'),
    quantity: integer(row['quantity'], 'кількість'),
    hasNorm: boolean(row['hasNorm'], 'є норма'),
    planVersion: integer(row['planVersion'], 'версія плану'),
    planMissing: nullableText(row['planMissing'], 'чому немає плану'),
    plan: list(row['plan'], 'план').map(planPart),
    issued: decimal(row['issued'], 'видано'),
    issues: list(row['issues'], 'видачі').map(itemFabricIssue),
    canIssue: boolean(row['canIssue'], 'можна видати'),
    cut: integer(row['cut'], 'розкроєно'),
    returned: decimal(row['returned'], 'повернено'),
    pairs: list(row['pairs'], 'пари тканини').map(pairFlow),
    canReturn: boolean(row['canReturn'], 'можна повернути'),
    // An API not updated yet has no such list; the card must open with it too.
    outside: list(row['outside'] ?? [], 'тканини поза планом').map(outsideFabric),
  };
}

export function mapFabricIssueItems(value: unknown): FabricIssueItems {
  const row = record(value, 'позиції для видачі');
  return {
    items: list(row['items'], 'позиції').map((item) => {
      const x = record(item, 'позиція');
      return {
        orderId: integer(x['orderId'], 'завдання', 1),
        orderNumber: integer(x['orderNumber'], 'номер завдання'),
        clientName: text(x['clientName'], 'клієнт'),
        itemId: integer(x['itemId'], 'позиція', 1),
        modelName: text(x['modelName'], 'модель'),
        fabricCode: nullableText(x['fabricCode'], 'код тканини'),
        fabricName: nullableText(x['fabricName'], 'тканина'),
        quantity: integer(x['quantity'], 'кількість'),
      };
    }),
    hasMore: boolean(row['hasMore'], 'є ще'),
  };
}

export function mapFabricAvailability(value: unknown): FabricAvailabilityPair[] {
  return list(record(value, 'наявність тканини')['pairs'], 'тканини').map((entry) => {
    const x = record(entry, 'тканина');
    return {
      fabricCode: nonEmptyText(x['fabricCode'], 'код тканини'),
      color: text(x['color'], 'колір'),
      stock: decimal(x['stock'], 'залишок'),
      reserved: decimal(x['reserved'], 'у броні'),
      free: decimal(x['free'], 'вільно'),
    };
  });
}
