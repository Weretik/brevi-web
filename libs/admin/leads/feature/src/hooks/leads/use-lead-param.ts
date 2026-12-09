import { useSearchParams } from 'react-router-dom';

/** `?lead=<id>` opens the lead card: links from «Мої завдання», the desk and «Мій день» keep working. */
export function useLeadParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const set = (id: number | null) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (id === null) params.delete('lead');
        else params.set('lead', String(id));
        return params;
      },
      { replace: true },
    );
  return {
    leadId: Number(searchParams.get('lead')) || null,
    open: (id: number) => set(id),
    close: () => set(null),
  };
}
