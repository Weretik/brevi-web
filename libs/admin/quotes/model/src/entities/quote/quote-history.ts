import type { QuotePerson } from './quote';

export type QuoteEventKind =
  | 'Created'
  | 'Saved'
  | 'Sent'
  | 'Repriced'
  | 'ResponsibleChanged'
  | 'Archived'
  | 'Restored'
  | 'Copied'
  | 'Imported'
  | 'EmbroideryAdded';

/** A line of «Історія змін». */
export interface QuoteEvent {
  readonly id: number;
  readonly kind: QuoteEventKind;
  readonly at: string;
  readonly actor: QuotePerson;
  readonly details: string | null;
}

/** What a line of «Історія змін» says happened. */
export const quoteEventLabels: Readonly<Record<QuoteEventKind, string>> = {
  Created: 'Створено',
  Saved: 'Збережено зміни',
  Sent: 'Надіслано клієнту',
  Repriced: 'Перераховано ціни',
  ResponsibleChanged: 'Передано іншому менеджеру',
  Archived: 'Перенесено в архів',
  Restored: 'Повернуто з архіву',
  Copied: 'Створено копією',
  Imported: 'Перенесено з калькулятора',
  EmbroideryAdded: 'Додано вишивку',
};
