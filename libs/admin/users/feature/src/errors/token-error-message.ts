import { maxActiveAccessTokens } from '@admin/users/model';

import { getStaffErrorMessage } from './staff-error-message';

import type { ApiError } from '@admin/shared/api-client';

const isApiError = (error: unknown): error is ApiError =>
  typeof error === 'object' && error !== null && 'code' in error && 'status' in error;

/** Messages for CLI tokens; the rest is shared with the users page. */
export const getTokenErrorMessage = (error: unknown): string => {
  if (!isApiError(error)) return getStaffErrorMessage(error);

  if (error.code === 'Forbidden') {
    return 'У вас немає доступу через CLI. Його вмикає директор у «Користувачі».';
  }
  if (error.status === 409) {
    return `Можна мати до ${maxActiveAccessTokens} активних токенів. Відкличте зайвий.`;
  }
  if (error.code === 'NotFound') return 'Токен не знайдено. Оновіть сторінку.';
  if (error.status === 429) return 'Забагато спроб. Зачекайте хвилину й спробуйте ще раз.';

  return getStaffErrorMessage(error);
};
