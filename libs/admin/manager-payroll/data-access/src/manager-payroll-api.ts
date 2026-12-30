import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import { mapPayoutOptions, mapPayrollMonth, mapPayrollRates } from './manager-payroll-response';

import type {
  PayoutInput,
  PayoutOptions,
  PayrollDaysInput,
  PayrollMonth,
  PayrollRates,
} from '@admin/manager-payroll/model';
import type { AdminApiError } from '@admin/shared/api-client';

/** 409 (already paid, the sum changed, days of a paid manager) carries the server's text in `detail`. */
export function managerPayrollApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на «Зарплата менеджерів».',
    notFound: 'Менеджера або виплату не знайдено.',
    badRequest: 'Перевірте поля.',
  });
}

const saved = () => undefined;
const month = { type: 'ManagerPayroll', id: 'MONTH' } as const;

/**
 * «Зарплата менеджерів» (MPAY-001). A month is counted from deals, so it carries the tag of the deal
 * lists: a saved deal refreshes it too. A refused payout refreshes it as well, to show the new sum.
 * Endpoint names are shared by the whole admin API, so they say «Manager»: the workshop has a payroll too.
 */
export const managerPayrollApi = adminApi
  .enhanceEndpoints({ addTagTypes: ['ManagerPayroll', 'DealList'] })
  .injectEndpoints({
    endpoints: (build) => ({
      getManagerPayrollMonth: build.query<PayrollMonth, string>({
        queryFn: (period, { signal }) =>
          apiCall(
            apiClient.GET('/api/manager-payroll/{month}', {
              params: { path: { month: period } },
              signal,
            }),
            mapPayrollMonth,
            managerPayrollApiError,
          ),
        providesTags: [month, { type: 'DealList', id: 'SALARY' }],
      }),
      setManagerPayrollDays: build.mutation<void, { month: string; input: PayrollDaysInput }>({
        queryFn: ({ month: period, input }, { signal }) =>
          apiCall(
            apiClient.PUT('/api/manager-payroll/{month}/days', {
              params: { path: { month: period } },
              body: input,
              signal,
            }),
            saved,
            managerPayrollApiError,
          ),
        invalidatesTags: [month],
      }),
      getManagerPayrollRates: build.query<PayrollRates[], void>({
        queryFn: (_arg, { signal }) =>
          apiCall(
            apiClient.GET('/api/manager-payroll/rates', { signal }),
            mapPayrollRates,
            managerPayrollApiError,
          ),
        providesTags: [{ type: 'ManagerPayroll', id: 'RATES' }],
      }),
      setManagerPayrollRates: build.mutation<void, PayrollRates>({
        queryFn: (body, { signal }) =>
          apiCall(
            apiClient.PUT('/api/manager-payroll/rates', { body, signal }),
            saved,
            managerPayrollApiError,
          ),
        invalidatesTags: (_result, error) => (error ? [] : ['ManagerPayroll']),
      }),
      getManagerPayoutOptions: build.query<PayoutOptions, void>({
        queryFn: (_arg, { signal }) =>
          apiCall(
            apiClient.GET('/api/manager-payroll/payout-options', { signal }),
            mapPayoutOptions,
            managerPayrollApiError,
          ),
        keepUnusedDataFor: 0,
      }),
      /** «Виплатити»: `requestId` is kept while the same payout is retried (idempotency rules). */
      createManagerPayout: build.mutation<
        void,
        { month: string; input: PayoutInput; requestId: string }
      >({
        queryFn: ({ month: period, input, requestId }, { signal }) =>
          apiCall(
            apiClient.POST('/api/manager-payroll/{month}/payouts', {
              params: { path: { month: period } },
              body: { ...input, requestId },
              signal,
            }),
            saved,
            managerPayrollApiError,
          ),
        invalidatesTags: [month],
      }),
      cancelManagerPayout: build.mutation<void, string>({
        queryFn: (id, { signal }) =>
          apiCall(
            apiClient.DELETE('/api/manager-payroll/payouts/{id}', {
              params: { path: { id } },
              signal,
            }),
            saved,
            managerPayrollApiError,
          ),
        invalidatesTags: [month],
      }),
    }),
  });

export const {
  useGetManagerPayrollMonthQuery,
  useSetManagerPayrollDaysMutation,
  useGetManagerPayrollRatesQuery,
  useSetManagerPayrollRatesMutation,
  useGetManagerPayoutOptionsQuery,
  useCreateManagerPayoutMutation,
  useCancelManagerPayoutMutation,
} = managerPayrollApi;
