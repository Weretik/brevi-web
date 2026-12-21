import { toAdminApiError, toApiError } from '@admin/shared/api-client';

/**
 * The server's own words for a refused change: which card already has this code (409), which field is
 * wrong (400); else a general message.
 */
export function customerNamesApiError(value: unknown) {
  const reason = toApiError(value);
  return toAdminApiError(value, {
    conflict: reason.message,
    badRequest: Object.values(reason.fieldErrors)[0],
    notFound: 'Запис або клієнта не знайдено. Оновіть сторінку.',
    unauthorized: 'У вас немає доступу до цієї дії.',
    fallback: 'Не вдалося зберегти зміни. Спробуйте ще раз.',
  });
}
