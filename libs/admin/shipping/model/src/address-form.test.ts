import { describe, expect, it } from 'vitest';

import { addressFormErrors, emptyAddressForm, formatPhone, normalizePhone } from './address-form';

describe('address form', () => {
  it('reads a Ukrainian phone in any common form', () => {
    expect(normalizePhone('067 123-45-67')).toBe('380671234567');
    expect(normalizePhone('+38 (067) 123 45 67')).toBe('380671234567');
    expect(normalizePhone('12345')).toBeNull();
    expect(formatPhone('380671234567')).toBe('+380 67 123 45 67');
  });

  it('names every empty field', () => {
    expect(Object.keys(addressFormErrors(emptyAddressForm))).toEqual([
      'city',
      'point',
      'recipientName',
      'recipientPhone',
    ]);
    expect(
      addressFormErrors({
        ...emptyAddressForm,
        city: 'Київ',
        point: '12',
        recipientName: 'Олена',
        recipientPhone: '0671234567',
      }),
    ).toEqual({});
  });
});
