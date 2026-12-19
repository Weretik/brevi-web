import type { AddressForm, DeliveryAddress, DeliveryKind } from './address';

export const deliveryKindLabels: Readonly<Record<DeliveryKind, string>> = {
  branch: 'Відділення',
  postomat: 'Поштомат',
  courier: "Кур'єр",
};

/** The label of «point» for the chosen kind. */
export function pointLabel(kind: DeliveryKind): string {
  if (kind === 'branch') return 'Номер відділення';
  if (kind === 'postomat') return 'Номер поштомата';
  return 'Вулиця, будинок, квартира';
}

/** A Ukrainian phone as the backend keeps it (12 digits), or null when it is not one. */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) digits = `38${digits}`;
  return digits.length === 12 && digits.startsWith('380') ? digits : null;
}

/** `380671234567` → `+380 67 123 45 67`; anything else as it is. */
export function formatPhone(value: string): string {
  const match = /^380(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(value);
  return match ? `+380 ${match[1]} ${match[2]} ${match[3]} ${match[4]}` : value;
}

export const emptyAddressForm: AddressForm = {
  kind: 'branch',
  city: '',
  point: '',
  recipientName: '',
  recipientPhone: '',
  label: '',
  comment: '',
};

export function addressFormOf(address: DeliveryAddress): AddressForm {
  return {
    kind: address.kind,
    city: address.city,
    point: address.point,
    recipientName: address.recipientName,
    recipientPhone: formatPhone(address.recipientPhone),
    label: address.label ?? '',
    comment: address.comment ?? '',
  };
}

/** Ukrainian messages for the empty or wrong fields; the server checks the same rules. */
export function addressFormErrors(form: AddressForm): Partial<Record<keyof AddressForm, string>> {
  const errors: Partial<Record<keyof AddressForm, string>> = {};
  if (!form.city.trim()) errors.city = 'Вкажіть місто.';
  if (!form.point.trim()) errors.point = 'Вкажіть номер відділення або адресу.';
  if (!form.recipientName.trim()) errors.recipientName = 'Вкажіть отримувача.';
  if (!normalizePhone(form.recipientPhone))
    errors.recipientPhone = 'Український номер з 10 цифр, наприклад 067 123 45 67.';
  return errors;
}
