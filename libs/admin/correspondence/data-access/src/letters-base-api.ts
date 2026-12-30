import { adminApi, toAdminApiError } from '@admin/shared/api-client';

import type { AdminApiError } from '@admin/shared/api-client';

/** 404, 409 (attached already, changed by somebody) and 503 (Gmail) carry the server's Ukrainian text. */
export function correspondenceApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на листування.',
    notFound: 'Лист не знайдено.',
    badRequest: 'Перевірте введені дані.',
  });
}

export const lettersBaseApi = adminApi.enhanceEndpoints({
  addTagTypes: ['CardLetters', 'UnsortedLetters', 'MyMailbox'],
});

/** Attaching, hiding and returning move letters between the cards and «Нерозібрані листи». */
export const letterLists = [
  { type: 'CardLetters' as const, id: 'LIST' },
  { type: 'UnsortedLetters' as const, id: 'LIST' },
];
