import {
  fabricBreakdown,
  plannedFabricMeters,
} from '../forms/order-create/fabric/fabric-breakdown';
import { addedLines } from '../forms/order-create/items/order-create-lines';
import { parseQuantity, productionItemDetails } from '../forms/orders/production-item-form';

import type {
  ItemCompositionRow,
  ProductionItem,
  ProductionOrder,
} from '../entities/orders/production-order';
import type { ProductionQuoteDraft } from '../entities/orders/production-order-inputs';
import type { CreateOrderFormValues } from '../forms/orders/production-order-form';

/** Rows of «Збережена комплектація» of one added item: the top fabric by colour, then the extra fabrics. */
function previewComposition(
  draft: ProductionQuoteDraft,
  values: CreateOrderFormValues['lines'][number],
): ItemCompositionRow[] {
  const item = draft.items.find((x) => x.quoteItemId === values.quoteItemId);
  const option = item?.options.find((x) => x.optionId === values.optionId);
  const quantity = parseQuantity(values.values.quantity) ?? 0;
  if (!item || !option) return [];
  const top = (fabricBreakdown(item.norm, values.values)?.rows ?? []).map(
    (row): ItemCompositionRow => ({
      purpose: 'Верх',
      materialCode: option.fabricCode,
      materialName: option.fabricName,
      color: row.color || null,
      normPerItem: row.perItem,
      plan: row.meters,
      unit: 'Metre',
    }),
  );
  const layers = option.layers.map((layer): ItemCompositionRow => ({
    purpose: layer.purpose,
    materialCode: layer.code,
    materialName: layer.name,
    color: null,
    normPerItem: layer.perItem,
    plan: Math.round(layer.perItem * quantity * 100) / 100,
    unit: 'Metre',
  }));
  return [...top, ...layers];
}

/**
 * The task as the workshop will see it, built from the form before anything is sent: only the added items, in the
 * order they were added. Nothing here is saved; the number and the stages are placeholders.
 */
export function previewOrder(
  draft: ProductionQuoteDraft,
  values: CreateOrderFormValues,
  now: Date,
): ProductionOrder {
  const items = addedLines(values.lines).flatMap((line, index): ProductionItem[] => {
    const item = draft.items.find((x) => x.quoteItemId === line.quoteItemId);
    const option = item?.options.find((x) => x.optionId === line.optionId);
    if (!item || !option) return [];
    const details = productionItemDetails(line.values);
    return [
      {
        id: line.quoteItemId,
        position: index + 1,
        modelCode: item.modelCode,
        modelName: item.name,
        fabricCode: option.fabricCode,
        fabricName: option.fabricName,
        quantity: details.quantity,
        dueDate: details.dueDate,
        mainColor: details.mainColor,
        additionalColors: details.additionalColors,
        sizesText: details.sizesText,
        technicalChanges: details.technicalChanges,
        comment: details.comment,
        applications: line.values.applications
          .filter((x) => x.place || x.description || x.color || x.embroidery)
          .map((x) => ({
            kind: x.kind,
            place: x.place.trim() || null,
            description: x.description.trim() || null,
            color: x.color.trim() || null,
            embroideryCalculationId: x.embroidery?.id ?? null,
            embroideryNumber: x.embroidery?.number ?? null,
            embroidery: null,
          })),
        plannedFabricMeters: plannedFabricMeters(item.norm, line.values),
        sewingRate: draft.seesSewingRate ? option.sewingRate : null,
        reportUnitPrice: null,
        stages: ['New'],
        currentStage: 'New',
        shippedQuantity: 0,
        shipmentUnconfirmed: false,
        shipments: [],
        description: {
          category: item.name.trim().split(/\s+/)[0] ?? '',
          season: item.season,
          fabricComposition: null,
          fabricDensity: null,
          compositionConfirmed: item.norm !== null,
          composition: previewComposition(draft, line),
        },
      },
    ];
  });
  const stamp = now.toISOString();
  return {
    id: 0,
    number: 0,
    status: 'New',
    clientName: values.header.clientName.trim(),
    quoteId: draft.quoteId,
    quoteNumber: draft.number,
    managerName: draft.managerName,
    orderDate: values.header.orderDate,
    comment: values.header.comment.trim() || null,
    priceTier: null,
    isTransferred: false,
    copiedFromOrderId: null,
    createdAt: stamp,
    createdByName: draft.managerName,
    updatedAt: stamp,
    version: 0,
    permissions: {
      canEdit: false,
      canCopy: false,
      canDelete: false,
      seesSewingRate: draft.seesSewingRate,
      seesReportPrice: false,
      canTrack: false,
      canClose: false,
      canCancel: false,
      canReopen: false,
      canManageFiles: false,
      canSendTelegram: false,
    },
    items,
    cancelReason: null,
    files: [],
    telegram: { status: 'NotSent', sentAt: null, sentByName: null, error: null, ready: false },
  };
}
