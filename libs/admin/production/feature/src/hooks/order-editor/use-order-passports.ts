import {
  fetchProductionItemPassport,
  renderPassportPages,
  useGetProductionOrderPassportsQuery,
} from '@admin/production/data-access';
import { missingPassportText, passportName } from '@admin/production/model';
import { useEffect, useRef, useState } from 'react';

import type {
  ItemPassportInfo,
  PassportPagesSource,
  ProductionOrder,
  SheetPassport,
} from '@admin/production/model';

type Loaded = SheetPassport | 'failed';

/** One read passport per item and file: a second preview of the same order does not read the PDFs again. */
const passportKey = (info: ItemPassportInfo) => `${info.itemId}|${info.fileName ?? ''}`;

/**
 * The model passports of an order for «Друк завдання + паспорт моделі»: the list from the API, then each PDF read
 * through the API and turned into page images. A model without a passport, or one that could not be read, is
 * named in `problems` and the task prints without it.
 */
export function useOrderPassports(order: ProductionOrder, enabled: boolean) {
  const list = useGetProductionOrderPassportsQuery(order.id, { skip: !enabled });
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const infos = list.data ?? [];
  const pending = enabled ? infos.filter((x) => x.hasPassport && !loaded[passportKey(x)]) : [];

  // One controller and one start per passport for the life of the page: a passport that finishes does not cancel
  // the others still being read.
  const controller = useRef<AbortController | null>(null);
  const started = useRef(new Set<string>());
  useEffect(
    () => () => {
      controller.current?.abort();
      controller.current = null;
      started.current.clear();
    },
    [],
  );

  const pendingKeys = pending.map(passportKey).join(',');
  useEffect(() => {
    controller.current ??= new AbortController();
    const { signal } = controller.current;
    for (const info of pending) {
      const key = passportKey(info);
      if (started.current.has(key)) continue;
      started.current.add(key);
      void fetchProductionItemPassport(order.id, info.itemId, signal)
        .then(renderPassportPages)
        .then(
          (pages): Loaded => ({ name: passportName(info.fileName ?? info.modelName), pages }),
          (): Loaded => 'failed',
        )
        .then((result) => {
          if (!signal.aborted) setLoaded((x) => ({ ...x, [key]: result }));
        });
    }
    // The keys of the pending passports decide the work; the objects are new on every render.
  }, [order.id, pendingKeys]);

  const byItem = new Map(infos.map((info) => [info.itemId, info]));
  const source: PassportPagesSource = (item) => {
    const info = byItem.get(item.id);
    const result = info?.hasPassport ? loaded[passportKey(info)] : undefined;
    return result && result !== 'failed' && result.pages.length > 0 ? result : null;
  };
  const problems = infos.flatMap((info) => {
    if (!info.hasPassport) return [missingPassportText(info)];
    return loaded[passportKey(info)] === 'failed'
      ? [`Паспорт моделі «${info.modelName}» не вдалося прочитати.`]
      : [];
  });

  return {
    loading: enabled && (list.isFetching || pending.length > 0),
    listFailed: enabled && Boolean(list.error),
    source,
    problems,
  };
}
