import { toAdminApiError } from '@admin/shared/api-client';

import { identifier, integer, items, record, text } from '../../validators/customer-response';

import type { CustomerFile } from '@admin/counterparties/model';

/** One file of `GET/POST …/customers/{id}/files` (CP-003). */
export function mapCustomerFile(value: unknown): CustomerFile {
  const row = record(value);
  return {
    publicId: identifier(row['publicId']),
    name: text(row['name']),
    contentType: text(row['contentType']),
    bytes: integer(row['bytes']),
    uploadedAt: text(row['uploadedAt']),
    uploadedById: integer(row['uploadedById']),
    uploadedByName: text(row['uploadedByName']),
  };
}

/** `GET …/customers/{id}/files`: «Файли», newest first. */
export function mapCustomerFiles(value: unknown): CustomerFile[] {
  return items(value).map(mapCustomerFile);
}

/** The server's own words for a refused file («Файл більший за 100 МБ.»), else a general message. */
export function customerFileApiError(value: unknown) {
  const error = toAdminApiError(value, {
    notFound: 'Файл або клієнта не знайдено. Оновіть сторінку.',
    fallback: 'Не вдалося виконати дію з файлом. Спробуйте ще раз.',
  });
  const reason = Object.values(error.fieldErrors)[0];
  return error.status === 400 && reason ? { ...error, message: reason } : error;
}
