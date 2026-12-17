import {
  useGetStaffAccessTokensQuery,
  useRevokeStaffAccessTokenMutation,
} from '@admin/users/data-access';
import { skipToken } from '@reduxjs/toolkit/query';
import { useState } from 'react';

import { getTokenErrorMessage } from '../../errors/token-error-message';

import type { AccessToken, StaffAccount } from '@admin/users/model';

/** The director's panel of someone's CLI tokens: the list and «Відкликати» with a confirmation. */
export function useStaffTokenActions(account: StaffAccount | null) {
  const tokensQuery = useGetStaffAccessTokensQuery(account?.id ?? skipToken);
  const [revokeToken, revokeState] = useRevokeStaffAccessTokenMutation();
  const [revokeTarget, setRevokeTarget] = useState<AccessToken | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestRevoke = (token: AccessToken) => {
    setError(null);
    setRevokeTarget(token);
  };

  const cancelRevoke = () => {
    setRevokeTarget(null);
    setError(null);
  };

  const confirmRevoke = async () => {
    if (!account || !revokeTarget) return;
    try {
      await revokeToken({ userId: account.id, tokenId: revokeTarget.id }).unwrap();
      cancelRevoke();
    } catch (revokeError) {
      setError(getTokenErrorMessage(revokeError));
    }
  };

  return {
    cancelRevoke,
    confirmRevoke,
    error,
    listError: tokensQuery.isError ? getTokenErrorMessage(tokensQuery.error) : null,
    refetch: () => void tokensQuery.refetch(),
    requestRevoke,
    revokeTarget,
    revoking: revokeState.isLoading,
    tokens: tokensQuery.currentData ?? [],
  };
}
