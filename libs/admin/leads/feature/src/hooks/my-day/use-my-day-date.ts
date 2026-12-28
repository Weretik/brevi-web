import { myDayDate, todayDateInput } from '@admin/leads/model';
import { useSearchParams } from 'react-router-dom';

/** The day open on «Мій день»: `?date=yyyy-mm-dd`, today without it. */
export function useMyDayDate() {
  const [params, setParams] = useSearchParams();
  const now = new Date();
  const today = todayDateInput(now);
  const value = myDayDate(params.get('date'), now);
  return {
    value,
    isToday: value === today,
    /** null is «Сьогодні». */
    select: (date: string | null) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (date === null || date === today) next.delete('date');
          else next.set('date', date);
          return next;
        },
        { replace: true },
      ),
  };
}

export type MyDayDate = ReturnType<typeof useMyDayDate>;
