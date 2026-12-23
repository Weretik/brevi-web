import { useCallback, useState } from 'react';

export interface ItemMessage {
  text: string;
  error: boolean;
}

/** The result of the last action on the item, shown in its card; the person closes it. */
export function useItemMessage() {
  const [message, setMessage] = useState<ItemMessage | null>(null);
  const show = useCallback(
    (text: string, error = text.startsWith('Не вдалося')) => setMessage({ text, error }),
    [],
  );
  const clear = useCallback(() => setMessage(null), []);
  return { message, show, clear };
}
