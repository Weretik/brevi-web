import { apiCall, apiClient } from '@admin/shared/api-client';

import { warehouseBaseApi } from './warehouse-base-api';
import { warehouseApiError } from '../errors/warehouse-api-error';
import { mapBooking, mapPlanFact } from '../mappers/stock/stock-reports.mapper';
import { mapHardware, mapValuation } from '../mappers/stock/stock-valuation.mapper';

import type {
  BookingReport,
  HardwareReport,
  PlanFactFilter,
  PlanFactReport,
  ValuationReport,
} from '@admin/warehouse/model';

/** Stock and issue changes change every report; the server calculates each one anew. */
const reportTags = [{ type: 'FabricStock' as const }, { type: 'ItemFabric' as const }];

const filterParams = (filter: PlanFactFilter) =>
  Object.fromEntries(Object.entries(filter).filter(([, value]) => value !== null));

/** The four reports of «Склад тканин» (WH-005), each behind its own page of «Права доступу». */
export const stockReportsApi = warehouseBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getFabricPlanFact: build.query<PlanFactReport, PlanFactFilter>({
      queryFn: (filter, { signal }) =>
        apiCall(
          apiClient.GET('/api/warehouse/reports/plan-fact', {
            params: { query: filterParams(filter) },
            signal,
          }),
          mapPlanFact,
          warehouseApiError,
        ),
      providesTags: reportTags,
    }),
    getFabricBooking: build.query<BookingReport, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/warehouse/reports/booking', { signal }),
          mapBooking,
          warehouseApiError,
        ),
      providesTags: reportTags,
    }),
    getFabricValuation: build.query<ValuationReport, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/warehouse/reports/valuation', { signal }),
          mapValuation,
          warehouseApiError,
        ),
      providesTags: reportTags,
    }),
    getHardwareOrder: build.query<HardwareReport, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/warehouse/reports/hardware', { signal }),
          mapHardware,
          warehouseApiError,
        ),
      providesTags: [{ type: 'ProductionOrder' as const }],
    }),
  }),
});

export const {
  useGetFabricBookingQuery,
  useGetFabricPlanFactQuery,
  useGetFabricValuationQuery,
  useGetHardwareOrderQuery,
} = stockReportsApi;
