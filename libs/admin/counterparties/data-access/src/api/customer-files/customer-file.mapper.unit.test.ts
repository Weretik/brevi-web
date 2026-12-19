import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { customerFileApiError, mapCustomerFiles } from './customer-file.mapper';

const row = {
  publicId: '44444444-4444-4444-8444-444444444444',
  name: 'договір.pdf',
  contentType: 'application/pdf',
  bytes: 2048,
  uploadedAt: '2026-12-19T10:00:00+00:00',
  uploadedById: 9,
  uploadedByName: 'Анна Менеджер',
};

describe('customer file mapper (CP-003)', () => {
  it('maps the list with who uploaded each file', () => {
    expect(mapCustomerFiles([row])).toEqual([row]);
  });

  it('refuses a malformed row', () => {
    expect(() => mapCustomerFiles([{ ...row, bytes: '2048' }])).toThrow();
  });

  it('shows the server reason of a refused file', () => {
    const refused = new HttpError(400, {
      title: 'One or more validation errors occurred.',
      errors: { file: ['Файл більший за 100 МБ.'] },
    });
    expect(customerFileApiError(refused).message).toBe('Файл більший за 100 МБ.');
  });
});
