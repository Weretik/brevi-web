import { adminApi } from '@admin/shared/api-client';

export const productionBaseApi = adminApi.enhanceEndpoints({
  addTagTypes: [
    'WorkshopEmployee',
    'FabricNorm',
    'ProductionOrder',
    'WorkshopSettings',
    'FabricStock',
    'FabricMovement',
    'ItemFabric',
    'ProductionWork',
    'SewingForecast',
    'Timesheet',
    'Payroll',
    'WorkshopArchive',
  ],
});

/**
 * What the booking of fabric depends on: stages, statuses, items and norms of orders. Whatever changes
 * them refreshes the «Тканина» card and the stock at once, without a reload (WH-D71, WH-D72).
 */
export const bookingTags = [{ type: 'ItemFabric' as const }, { type: 'FabricStock' as const }];
