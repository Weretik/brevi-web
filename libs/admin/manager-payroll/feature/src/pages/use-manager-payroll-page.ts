import { useGetManagerPayrollMonthQuery } from '@admin/manager-payroll/data-access';
import { kyivToday } from '@admin/manager-payroll/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { PayrollMonth } from '@admin/manager-payroll/model';

/** While an expense is on its way to «Бухгалтерія», the page asks for its state this often. */
const expensePollMs = 20_000;

type Panel = { kind: 'days' } | { kind: 'rates' } | { kind: 'payout'; userId: number } | null;

const expensePending = (month: PayrollMonth | undefined) =>
  month?.managers.some(({ payout }) => payout?.expense === 'Pending') ?? false;

/** The month of the address (`?month=yyyy-mm`, the current one without it), its report and the open panel. */
export function useManagerPayrollPage() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('month') ?? '';
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) ? asked : kyivToday().slice(0, 7);
  const [panel, setPanel] = useState<Panel>(null);
  const [polling, setPolling] = useState(false);
  const query = useGetManagerPayrollMonthQuery(month, {
    pollingInterval: polling ? expensePollMs : 0,
  });
  const report = query.currentData ?? null;
  const pending = expensePending(query.currentData);
  if (pending !== polling) setPolling(pending);

  return {
    month,
    report,
    loading: query.isFetching && !report,
    error: query.isError
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити зарплату менеджерів.')
      : null,
    reload: () => void query.refetch(),
    chooseMonth: (next: string) => {
      setPanel(null);
      setParams({ month: next }, { replace: true });
    },
    panel,
    openDays: () => setPanel({ kind: 'days' }),
    openRates: () => setPanel({ kind: 'rates' }),
    openPayout: (userId: number) => setPanel({ kind: 'payout', userId }),
    closePanel: () => setPanel(null),
  };
}
