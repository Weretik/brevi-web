import { useSavedNotice } from '@admin/references/ui';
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
  opened: DeliveryAddress | null,
  onDone: () => void,
) {
  // After «Додати» the panel keeps editing the created record, so another save never adds a second one.
  const [address, setAddress] = useState(opened);
  const { notice, showNotice } = useSavedNotice();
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
    } catch (error) {
      setMessage(adminApiErrorMessage(error, fallback));
    }
  }

  async function save() {
    setTouched(true);
    if (saving || Object.keys(addressFormErrors(values)).length > 0) return;
    await run(async () => {
      if (address) {
        setAddress(await update({ customerId, id: address.id, form: values }).unwrap());
      } else {
        const id = requestId.forPayload(values);
        setAddress(await create({ customerId, form: values, requestId: id }).unwrap());
        requestId.renew();
      }
      showNotice('Адресу збережено.');
    }, 'Не вдалося зберегти адресу.');
  }

  return {
    editing,
    values,
    errors,
    message,
    notice,
    address,
    saving,
    enableEditing: () => setEditing(true),
    change: (patch: Partial<AddressForm>) => setValues((current) => ({ ...current, ...patch })),
    save,
    makeDefault: () =>
      address && !saving
        ? run(async () => {
            await makeDefault({ customerId, id: address.id }).unwrap();
            setAddress({ ...address, isDefault: true });
            showNotice('Адреса тепер основна.');
          }, 'Не вдалося зробити адресу основною.')
        : Promise.resolve(),
    remove: () =>
      address && !saving
        ? run(async () => {
            await remove({ customerId, id: address.id }).unwrap();
            onDone();
          }, 'Не вдалося видалити адресу.')
        : Promise.resolve(),
  };
}
