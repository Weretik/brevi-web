import { useGetDealOptionsQuery, useSaveDealStagesMutation } from '@admin/deals/data-access';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

export interface DealStageRow {
  /** Stable React key of the row; never sent. */
  key: number;
  name: string;
}

let rowSeed = 0;
const row = (name: string): DealStageRow => ({ key: (rowSeed += 1), name });

/** The same stage typed twice (case ignored) is refused by BreviERP too; checked here first. */
export function duplicateStage(rows: readonly DealStageRow[]): string | null {
  const seen = new Set<string>();
  for (const { name } of rows) {
    const key = name.trim().toLocaleLowerCase('uk');
    if (!key) continue;
    if (seen.has(key)) return name.trim();
    seen.add(key);
  }
  return null;
}

/** «Етапи угод» (DEAL-003 D2): the list as rows, moved, added and removed, saved as a whole. */
export function useDealStages() {
  const options = useGetDealOptionsQuery();
  const [rows, setRows] = useState<DealStageRow[] | null>(null);
  const { notice, showNotice } = useSavedNotice();
  const [error, setError] = useState<string | null>(null);
  const [save, state] = useSaveDealStagesMutation();
  const current = rows ?? (options.data?.stageNames ?? []).map(row);
  const duplicate = duplicateStage(current);

  const change = (next: DealStageRow[]) => setRows(next);
  const move = (index: number, by: -1 | 1) => {
    const next = [...current];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    change(next);
  };

  async function submit() {
    setError(null);
    if (duplicate) return;
    try {
      const saved = await save(current.map((item) => item.name.trim()).filter(Boolean)).unwrap();
      setRows(saved.map(row));
      showNotice('Етапи збережено.');
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося зберегти етапи. Спробуйте ще раз.'));
    }
  }

  return {
    rows: current,
    loading: options.isLoading,
    saving: state.isLoading,
    notice,
    error: error ?? (duplicate ? `Етап «${duplicate}» повторюється.` : null),
    rename: (index: number, name: string) =>
      change(current.map((item, i) => (i === index ? { ...item, name } : item))),
    add: () => change([...current, row('')]),
    remove: (index: number) => change(current.filter((_item, i) => i !== index)),
    moveUp: (index: number) => move(index, -1),
    moveDown: (index: number) => move(index, 1),
    submit,
  };
}

export type DealStagesEditor = ReturnType<typeof useDealStages>;
