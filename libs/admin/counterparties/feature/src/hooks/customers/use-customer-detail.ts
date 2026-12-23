import { useGetCustomerQuery, useReviseCustomerMutation } from '@admin/counterparties/data-access';
import { useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { customerError } from '../../errors/customer-error';
import { useClientDirtyGuard } from '../navigation/use-client-dirty-guard';

import type { CustomerContact, CustomerDetail, CustomerDraft } from '@admin/counterparties/model';

export function useCustomerDetail() {
  const { customerId = '' } = useParams();
  const query = useGetCustomerQuery(customerId);
  const customer = query.currentData;
  const [revise, state] = useReviseCustomerMutation();
  const [dirty, setDirty] = useState(false);
  const [contactDirty, setContactDirty] = useState(false);
  const [mergeDirty, setMergeDirty] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [reloadConfirm, setReloadConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState('');
  const [contact, setContact] = useState<{ value?: CustomerContact } | null>(null);
  const [merge, setMerge] = useState(false);
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const requestId = useRequestId();
  const { blocker } = useClientDirtyGuard(dirty || contactDirty || mergeDirty);
  async function refresh() {
    setReloadConfirm(false);
    try {
      await query.refetch().unwrap();
      setEpoch((value) => value + 1);
      setDirty(false);
      setError(null);
    } catch (error) {
      setError(customerError(error));
    }
  }
  /** Saves the edited client at the revision the panel shows; null when the server refused. */
  async function save(draft: CustomerDraft, revision: number): Promise<CustomerDetail | null> {
    const intent = { customerId, revision, draft };
    setError(null);
    setSaved(false);
    try {
      const answer = await revise({
        ...intent,
        requestId: requestId.forPayload(intent),
      }).unwrap();
      setDirty(false);
      setSaved(true);
      return answer;
    } catch (error) {
      setError(customerError(error));
      return null;
    }
  }
  const pending = state.isLoading || query.isFetching;

  return {
    customerId,
    query,
    customer,
    state,
    dirty,
    setDirty,
    setContactDirty,
    setMergeDirty,
    epoch,
    reloadConfirm,
    setReloadConfirm,
    error,
    duplicates,
    setDuplicates,
    contact,
    setContact,
    merge,
    setMerge,
    saved,
    setSaved,
    navigate,
    blocker,
    refresh,
    save,
    pending,
  };
}
