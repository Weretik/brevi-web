import type { CustomerCallsPage } from './call';
import type { TelephonyStatus } from './telephony-settings';

const kyivDay = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/**
 * Only the problems of «Телефонія Binotel», each with its reason and what to do (Admin UI: no «all OK» badges).
 * The history line is information while it is still loading.
 */
export function telephonyProblems(status: TelephonyStatus): string[] {
  const problems: string[] = [];
  if (!status.apiConfigured)
    problems.push(
      'Немає ключа і секрету API Binotel: історія дзвінків і записи не завантажуються. Додайте секрети binotel-key і binotel-secret.',
    );
  if (!status.webhookConfigured)
    problems.push(
      'Немає токена вебхука: нові дзвінки не надходять одразу. Додайте секрет binotel-webhook-token і вкажіть адресу вебхука в Binotel.',
    );
  if (status.lastError) problems.push(`Останній запуск «Дзвінки Binotel»: ${status.lastError}`);
  return problems;
}

/** «Історію завантажено до 01.06.2026, продовжується щогодини.» while the history is not complete; else null. */
export function historyProgress(status: TelephonyStatus): string | null {
  if (!status.apiConfigured || status.historyComplete || !status.historyReachedAt) return null;
  return `Історію завантажено до ${kyivDay.format(new Date(status.historyReachedAt))}, продовжується щогодини.`;
}

/** Why a client's call list is empty, or null when it has calls or nothing needs explaining. */
export function emptyCallsReason(page: CustomerCallsPage): string {
  if (!page.connected) return 'Binotel ще не підключено, тому дзвінків немає.';
  if (!page.hasPhones) return 'У контактах клієнта немає телефону, тому дзвінки не знайти.';
  return 'Дзвінків з номерами клієнта немає.';
}
