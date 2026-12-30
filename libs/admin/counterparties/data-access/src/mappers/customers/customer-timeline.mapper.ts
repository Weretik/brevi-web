import {
  identifier,
  integer,
  items,
  nullableText,
  record,
  text,
} from '../../validators/customer-response';

import type {
  CustomerChange,
  CustomerChangeAction,
  CustomerHistoryPage,
  CustomerNote,
} from '@admin/counterparties/model';

const actions: readonly CustomerChangeAction[] = [
  'Created',
  'Imported',
  'Changed',
  'ContactAdded',
  'ContactChanged',
  'Merged',
  'MergedInto',
  'FileAdded',
  'FileRemoved',
  'NoteChanged',
  'NoteRemoved',
  'LegalEntityAdded',
  'LegalEntityChanged',
  'LegalEntityRemoved',
  'AliasAdded',
  'AliasChanged',
  'AliasRemoved',
  'LeadAccepted',
];

function action(value: unknown): CustomerChangeAction {
  const found = actions.find((known) => known === value);
  if (!found) throw new Error('Невідома дія в історії клієнта.');
  return found;
}

function mapChange(value: unknown): CustomerChange {
  const row = record(value);
  return {
    occurredAt: text(row['occurredAt']),
    authorUserId: row['authorUserId'] === null ? null : integer(row['authorUserId']),
    authorName: text(row['authorName']),
    action: action(row['action']),
    subject: nullableText(row['subject']),
    changes: items(row['changes']).map((item) => {
      const field = record(item);
      return {
        field: text(field['field']),
        from: nullableText(field['from']),
        to: nullableText(field['to']),
      };
    }),
  };
}

/** GET …/customers/{id}/history: one page of «Історія змін». */
export function mapCustomerHistoryPage(value: unknown): CustomerHistoryPage {
  const row = record(value);
  return {
    items: items(row['items']).map(mapChange),
    total: integer(row['total'], 0),
    page: integer(row['page']),
    pageSize: integer(row['pageSize']),
  };
}

/** GET …/customers/{id}/notes: «Нотатки», newest first. */
export function mapCustomerNotes(value: unknown): CustomerNote[] {
  return items(value).map((item) => {
    const row = record(item);
    return {
      publicId: identifier(row['publicId']),
      text: text(row['text']),
      source: row['source'] === 'keepincrm' ? 'keepincrm' : 'brevi',
      writtenAt: nullableText(row['writtenAt']),
      authorName: nullableText(row['authorName']),
      editedAt: nullableText(row['editedAt'] ?? null),
      editedByName: nullableText(row['editedByName'] ?? null),
    };
  });
}
