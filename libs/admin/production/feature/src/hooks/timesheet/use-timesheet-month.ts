import {
  useGetTimesheetMonthQuery,
  useSaveTimesheetDayMutation,
} from '@admin/production/data-access';
import { payrollMonthOf, todayIso } from '@admin/production/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { TimesheetCell } from '@admin/production/ui';

/** «Табель» of a chosen month and the correction of one mark. */
export function useTimesheetMonth() {
  const current = payrollMonthOf(todayIso());
  const [month, setMonth] = useState(current);
  const [cell, setCell] = useState<TimesheetCell | null>(null);
  const [error, setError] = useState<string | null>(null);
  const query = useGetTimesheetMonthQuery(month);
  const [saveDay, saving] = useSaveTimesheetDayMutation();

  function open(next: TimesheetCell | null) {
    setError(null);
    setCell(next);
  }

  async function save(minutes: number) {
    if (!cell || saving.isLoading) return;
    if (cell.mark?.minutes === minutes) return open(null);
    setError(null);
    try {
      const entry = {
        employeeId: cell.row.employeeId,
        minutes,
        version: cell.mark?.version ?? null,
      };
      await saveDay({ date: cell.date, entries: [entry] }).unwrap();
      open(null);
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти відмітку.'));
      // Someone else may have changed it: show what is saved now.
      void query.refetch();
    }
  }

  return {
    current,
    month,
    // The data of the chosen month only, never of the one shown before.
    grid: query.currentData,
    query,
    cell,
    error,
    saving: saving.isLoading,
    open,
    save,
    choose: (next: string) => {
      if (!next) return;
      open(null);
      setMonth(next > current ? current : next);
    },
  };
}
