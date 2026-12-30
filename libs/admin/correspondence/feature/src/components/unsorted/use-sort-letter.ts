import {
  useAttachLetterMutation,
  useHideLettersMutation,
  useReturnLettersMutation,
} from '@admin/correspondence/data-access';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { LetterCardOption } from '@admin/correspondence/model';

/** Where the letter is now: in the lists it was opened from, or moved by the last action. */
export type LetterPlace = 'unsorted' | 'hidden' | 'attached';

/** «Прив’язати», «Сховати» and «Повернути» of one open letter; the panel stays open and says what happened. */
export function useSortLetter(id: string, start: LetterPlace) {
  const [place, setPlace] = useState(start);
  const [error, setError] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  const [attach, attaching] = useAttachLetterMutation();
  const [hide, hiding] = useHideLettersMutation();
  const [giveBack, returning] = useReturnLettersMutation();
  const busy = attaching.isLoading || hiding.isLoading || returning.isLoading;

  const run = async (action: () => Promise<unknown>, next: LetterPlace, text: string) => {
    if (busy) return;
    setError(null);
    try {
      await action();
      setPlace(next);
      showNotice(text);
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося змінити лист.'));
    }
  };

  return {
    place,
    busy,
    error,
    notice,
    attach: ({ card, name }: LetterCardOption) =>
      run(() => attach({ id, card }).unwrap(), 'attached', `Лист прив’язано до картки «${name}».`),
    hide: () => run(() => hide([id]).unwrap(), 'hidden', 'Лист сховано.'),
    giveBack: () =>
      run(() => giveBack([id]).unwrap(), 'unsorted', 'Лист повернуто в «Нерозібрані».'),
  };
}
