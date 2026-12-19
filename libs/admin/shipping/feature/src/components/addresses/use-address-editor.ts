import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import {
  useCreateDeliveryAddressMutation,
  useDeleteDeliveryAddressMutation,
  useSetDefaultDeliveryAddressMutation,
  useUpdateDeliveryAddressMutation,
} from '@admin/shipping/data-access';
import { addressFormErrors, addressFormOf, emptyAddressForm } from '@admin/shipping/model';
import { useState } from 'react';

import type { AddressForm, DeliveryAddress } from '@admin/shipping/model';

/**
 * State and actions of the address drawer (SHP-001 R-01, R-02): a new address starts editable, an existing one
 * read-only until «Редагувати». Every mutation has a pending lock; «Додати» keeps its `requestId` while the same
 * values are retried. The server's Ukrainian text is shown as it is.
 */
export function useAddressEditor(
  customerId: string,
  address: DeliveryAddress | null,
  onDone: () => void,
) {
  const [editing, setEditing] = useState(address === null);
  const [values, setValues] = useState<AddressForm>(
    address ? addressFormOf(address) : emptyAddressForm,
  );
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const requestId = useRequestId();
  const [create, created] = useCreateDeliveryAddressMutation();
  const [update, updated] = useUpdateDeliveryAddressMutation();
  const [makeDefault, defaulted] = useSetDefaultDeliveryAddressMutation();
  const [remove, removed] = useDeleteDeliveryAddressMutation();
  const saving = created.isLoading || updated.isLoading || defaulted.isLoading || removed.isLoading;
  const errors = touched ? addressFormErrors(values) : {};

  async function run(action: () => Promise<unknown>, fallback: string) {
    setMessage(null);
    try {
      await action();
      onDone();
    } catch (error) {
      setMessage(adminApiErrorMessage(error, fallback));
    }
  }

  async function save() {
    setTouched(true);
    if (saving || Object.keys(addressFormErrors(values)).length > 0) return;
    await run(async () => {
      if (address) {
        await update({ customerId, id: address.id, form: values }).unwrap();
        return;
      }
      await create({ customerId, form: values, requestId: requestId.forPayload(values) }).unwrap();
      requestId.renew();
    }, 'Не вдалося зберегти адресу.');
  }

  return {
    editing,
    values,
    errors,
    message,
    saving,
    enableEditing: () => setEditing(true),
    change: (patch: Partial<AddressForm>) => setValues((current) => ({ ...current, ...patch })),
    save,
    makeDefault: () =>
      address && !saving
        ? run(
            () => makeDefault({ customerId, id: address.id }).unwrap(),
            'Не вдалося зробити адресу основною.',
          )
        : Promise.resolve(),
    remove: () =>
      address && !saving
        ? run(() => remove({ customerId, id: address.id }).unwrap(), 'Не вдалося видалити адресу.')
        : Promise.resolve(),
  };
}
