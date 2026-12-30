import type { CustomerChange, CustomerChangeAction } from '../../entities/timeline/customer-change';

const actions: Readonly<Record<CustomerChangeAction, string>> = {
  Created: 'Створено картку',
  Imported: 'Перенесено з KeepinCRM',
  Changed: 'Змінено реквізити',
  ContactAdded: 'Додано контакт',
  ContactChanged: 'Змінено контакт',
  Merged: 'Приєднано дубль',
  MergedInto: 'Об’єднано з клієнтом',
  FileAdded: 'Додано файл',
  FileRemoved: 'Видалено файл',
  NoteChanged: 'Змінено нотатку',
  NoteRemoved: 'Видалено нотатку',
  LegalEntityAdded: 'Додано юрособу',
  LegalEntityChanged: 'Змінено юрособу',
  LegalEntityRemoved: 'Видалено юрособу',
  AliasAdded: 'Додано назву',
  AliasChanged: 'Змінено назву',
  AliasRemoved: 'Видалено назву',
  LeadAccepted: 'Прийнято ліда',
};

/** The title of a history line: «Змінено контакт «Олена»». */
export function describeCustomerChange(change: CustomerChange): string {
  const action = actions[change.action];
  return change.subject ? `${action} «${change.subject}»` : action;
}

/** A value of a changed field as the card shows it; an empty value is «—». */
export function changeValue(value: string | null): string {
  return value ?? '—';
}
