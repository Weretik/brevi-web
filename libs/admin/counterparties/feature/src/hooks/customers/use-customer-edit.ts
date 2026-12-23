import { customerDraft, customerErrors } from '@admin/counterparties/model';
import { useSavedNotice } from '@admin/references/ui';
import { useEffect, useState } from 'react';

import type { CustomerDetail, CustomerDraft } from '@admin/counterparties/model';

interface Options {
  opened: CustomerDetail;
  onDirty: (dirty: boolean) => void;
  onSave: (draft: CustomerDraft, revision: number) => Promise<CustomerDetail | null>;
}

/** Draft, checks and save of «Редагувати клієнта». After a save the draft starts from the server's answer. */
export function useCustomerEdit({ opened, onDirty, onSave }: Options) {
  const [customer, setCustomer] = useState(opened);
  const { notice, showNotice } = useSavedNotice();
  const [draft, setDraft] = useState(() => customerDraft(customer));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(customerDraft(customer));
  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  async function submit() {
    const found = customerErrors(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    const saved = await onSave(draft, customer.revision);
    if (!saved) return;
    setCustomer(saved);
    setDraft(customerDraft(saved));
    showNotice('Клієнта збережено.');
  }

  return { customer, draft, setDraft, errors, dirty, notice, submit };
}
