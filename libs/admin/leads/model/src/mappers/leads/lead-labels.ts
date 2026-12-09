import type { LeadOutcome, LeadSource, LeadStage } from '../../entities/lead';

export type LeadTone = 'default' | 'info' | 'warning' | 'success' | 'error';

export const leadOutcomeLabels: Readonly<Record<LeadOutcome, string>> = {
  Retry: 'Повторити пізніше',
  Callback: 'Передзвонити',
  Talking: 'Розмова з відповідальним',
  Offer: 'Пропозиція',
  Client: 'Став клієнтом',
  Closed: 'Закрити лід',
};

/** A short hint under a result button of «Мій день». */
export function leadOutcomeHint(outcome: LeadOutcome, retryDays: number | null): string {
  switch (outcome) {
    case 'Retry':
      return `повтор через ${retryDays ?? 1} дн`;
    case 'Callback':
    case 'Talking':
    case 'Offer':
      return 'оберіть дату';
    case 'Client':
      return 'завершить роботу';
    default:
      return 'закриє лід';
  }
}

export const leadOutcomes: readonly LeadOutcome[] = [
  'Retry',
  'Callback',
  'Talking',
  'Offer',
  'Client',
  'Closed',
];

export const isLeadOpen = (stage: LeadStage) => stage !== 'Client' && stage !== 'Closed';

/** The pill of «Коментар · результат дзвінка»: a talk or a deal is good news, a callback waits, a refusal ends. */
export const leadOutcomeTones: Readonly<Record<LeadOutcome, LeadTone>> = {
  Retry: 'default',
  Callback: 'warning',
  Talking: 'success',
  Offer: 'success',
  Client: 'success',
  Closed: 'error',
};

export const leadSourceLabels: Readonly<Record<LeadSource, string>> = {
  Sheet: 'Таблиця',
  KeepinCrm: 'KeepinCRM',
  Manual: 'Вручну',
};

export const leadSources: readonly LeadSource[] = ['Sheet', 'KeepinCrm', 'Manual'];
